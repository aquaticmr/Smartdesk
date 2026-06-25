package com.example.smartdesk.demo.repository;

import com.example.smartdesk.demo.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    List<Ticket> findByStatusAndCreatedAtBefore(Ticket.Status status, LocalDateTime time);
}