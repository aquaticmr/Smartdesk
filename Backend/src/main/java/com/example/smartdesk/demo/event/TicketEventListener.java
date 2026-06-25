package com.example.smartdesk.demo.event;

import com.example.smartdesk.demo.model.AuditLog;
import com.example.smartdesk.demo.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class TicketEventListener {

    private final AuditLogRepository auditLogRepository;

    @Async // Runs in a background thread!
    @EventListener
    public void handleTicketCreated(TicketCreatedEvent event) {
        log.info("Backend Processing: Creating audit log for ticket #{}", event.ticket().getId());

        AuditLog audit = new AuditLog();
        audit.setTicketId(event.ticket().getId());
        audit.setAction("TICKET_CREATED");
        audit.setDetails("AI Triaged with priority: " + event.ticket().getPriority());

        auditLogRepository.save(audit);

        // Here you would also call EmailService.send() or SlackIntegrationService.notify()
    }
}