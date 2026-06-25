package com.example.smartdesk.demo.event;

import com.example.smartdesk.demo.model.Ticket;

public record TicketActionEvent(
        Ticket ticket,
        String action,
        String details,
        String actor
) {}
