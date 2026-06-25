package com.example.smartdesk.demo.controller;

import com.example.smartdesk.demo.dto.TicketRequest;
import com.example.smartdesk.demo.model.AuditLog;
import com.example.smartdesk.demo.model.Ticket;
import com.example.smartdesk.demo.model.User;
import com.example.smartdesk.demo.service.TicketService;
import com.example.smartdesk.demo.service.AuditService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketController {
    private final TicketService ticketService;
    private final AuditService auditService;

    @PostMapping
    public ResponseEntity<Ticket> create(@Valid @RequestBody TicketRequest req, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ticketService.createTicket(req, user));
    }

    @GetMapping
    public ResponseEntity<List<Ticket>> getAll() {
        return ResponseEntity.ok(ticketService.getAllTickets());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Ticket> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.getTicketById(id));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Ticket> updateStatus(@PathVariable Long id, @RequestParam Ticket.Status status, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ticketService.updateStatus(id, status, user));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<List<AuditLog>> getHistory(@PathVariable Long id) {
        return ResponseEntity.ok(auditService.getHistoryForTicket(id));
    }

    @GetMapping("/{id}/similar")
    public ResponseEntity<List<Ticket>> getSimilar(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.getSimilarTickets(id));
    }
}