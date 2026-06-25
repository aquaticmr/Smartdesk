package com.example.smartdesk.demo.event;

import com.example.smartdesk.demo.model.Ticket;

/**
 * Using a record for the event payload (Java 21)
 */
public record TicketCreatedEvent(Ticket ticket) {}
