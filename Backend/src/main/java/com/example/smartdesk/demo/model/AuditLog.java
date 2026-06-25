package com.example.smartdesk.demo.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long ticketId;

    private String action; // e.g., TICKET_CREATED, STATUS_CHANGED, AI_TRIAGED

    @Column(columnDefinition = "TEXT")
    private String details; // e.g., "Status changed from OPEN to IN_PROGRESS"

    private String actor; // The email of the user or "SYSTEM_AI"

    private LocalDateTime timestamp;
}