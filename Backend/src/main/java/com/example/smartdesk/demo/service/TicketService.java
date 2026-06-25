package com.example.smartdesk.demo.service;

import com.example.smartdesk.demo.dto.TicketRequest;
import com.example.smartdesk.demo.model.*;
import com.example.smartdesk.demo.repository.TicketRepository;
import com.example.smartdesk.demo.event.TicketCreatedEvent;
import com.example.smartdesk.demo.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service @RequiredArgsConstructor
public class TicketService {
    private final TicketRepository ticketRepository;
    private final AiService aiService;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional
    public Ticket createTicket(TicketRequest req, User user) {
        Ticket ticket = new Ticket();
        ticket.setTitle(req.title());
        ticket.setDescription(req.description());
        ticket.setCreatedBy(user);

        // AI Logic
        ticket.setPriority(aiService.predictPriority(req.description()));

        Ticket saved = ticketRepository.save(ticket);

        // Register the embedding in the AI service
        aiService.saveTicketEmbedding(saved.getId(), saved.getTitle() + " " + saved.getDescription());

        // Trigger Event (Async Audit/Notifications)
        eventPublisher.publishEvent(new TicketCreatedEvent(saved));

        return saved;
    }

    @Transactional
    public Ticket updateStatus(Long id, Ticket.Status status, User user) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + id));

        if (ticket.getAssignedTo() != null 
                && !ticket.getAssignedTo().getId().equals(user.getId()) 
                && user.getRole() != User.Role.ROLE_ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException(
                "You are not authorized to update this ticket because it is assigned to " + ticket.getAssignedTo().getFullName()
            );
        }

        ticket.setStatus(status);
        if (status == Ticket.Status.IN_PROGRESS || status == Ticket.Status.ASSIGNED) {
            if (user != null && user.getRole() == User.Role.ROLE_AGENT) {
                ticket.setAssignedTo(user);
            }
        } else if (status == Ticket.Status.OPEN || status == Ticket.Status.AI_TRIAGED) {
            ticket.setAssignedTo(null);
        }
        ticket.setUpdatedAt(LocalDateTime.now());
        return ticketRepository.save(ticket);
    }

    public List<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }

    public Ticket getTicketById(Long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + id));
    }

    public List<Ticket> getSimilarTickets(Long id) {
        List<Long> similarIds = aiService.getSimilarTicketIds(id);
        if (similarIds.isEmpty()) {
            return List.of();
        }
        List<Ticket> tickets = ticketRepository.findAllById(similarIds);
        // Sort by the order of similarIds returned by the AI Service
        return similarIds.stream()
                .map(similarId -> tickets.stream().filter(t -> t.getId().equals(similarId)).findFirst().orElse(null))
                .filter(java.util.Objects::nonNull)
                .toList();
    }
}