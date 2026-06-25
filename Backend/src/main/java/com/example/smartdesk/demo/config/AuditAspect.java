package com.example.smartdesk.demo.config;

import com.example.smartdesk.demo.model.Ticket;
import com.example.smartdesk.demo.event.TicketActionEvent;
import lombok.RequiredArgsConstructor;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Aspect
@Component
@RequiredArgsConstructor
public class AuditAspect {

    private final ApplicationEventPublisher eventPublisher;

    // Automatically intercepts any method in TicketService that returns a Ticket
    // specifically targeting status updates.
    @AfterReturning(
            pointcut = "execution(* com.example.smartdesk.demo.service.TicketService.updateStatus(..))",
            returning = "ticket"
    )
    public void logStatusUpdate(Object ticket) {
        if (ticket instanceof Ticket t) {
            String currentUser = SecurityContextHolder.getContext().getAuthentication().getName();

            eventPublisher.publishEvent(new TicketActionEvent(
                    t,
                    "STATUS_UPDATE",
                    "Ticket moved to status: " + t.getStatus(),
                    currentUser
            ));
        }
    }
}
