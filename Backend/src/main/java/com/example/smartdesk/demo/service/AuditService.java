package com.example.smartdesk.demo.service;

import com.example.smartdesk.demo.model.AuditLog;
import com.example.smartdesk.demo.repository.AuditLogRepository;
import com.example.smartdesk.demo.event.TicketActionEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    /**
     * ASYNC LISTENER: This catches events published from anywhere in the app.
     * It runs on a separate thread so the main API call stays fast.
     */
    @Async
    @EventListener
    public void handleTicketEvent(TicketActionEvent event) {
        log.info("Auditing action {} for Ticket ID: {}", event.action(), event.ticket().getId());

        AuditLog logEntry = AuditLog.builder()
                .ticketId(event.ticket().getId())
                .action(event.action())
                .details(event.details())
                .actor(event.actor())
                .timestamp(LocalDateTime.now())
                .build();

        auditLogRepository.save(logEntry);
    }

    public List<AuditLog> getHistoryForTicket(Long ticketId) {
        return auditLogRepository.findByTicketIdOrderByTimestampDesc(ticketId);
    }
}
