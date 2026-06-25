package com.example.smartdesk.demo.scheduler;

import com.example.smartdesk.demo.model.Ticket;
import com.example.smartdesk.demo.repository.TicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;

@Component @RequiredArgsConstructor
public class SLAScheduler {
    private final TicketRepository ticketRepository;

    @Scheduled(fixedRate = 900000) // 15 mins
    public void checkSLA() {
        LocalDateTime limit = LocalDateTime.now().minusHours(4);
        ticketRepository.findByStatusAndCreatedAtBefore(Ticket.Status.OPEN, limit)
                .forEach(t -> {
                    t.setPriority(Ticket.Priority.CRITICAL);
                    ticketRepository.save(t);
                    System.out.println("SLA Escalated for ticket: " + t.getId());
                });
    }
}
