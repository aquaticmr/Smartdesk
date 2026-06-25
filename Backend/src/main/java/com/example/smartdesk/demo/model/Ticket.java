package com.example.smartdesk.demo.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity @Table(name = "tickets")
@Getter @Setter @NoArgsConstructor
public class Ticket {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String title;
    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    private Status status = Status.OPEN;
    @Enumerated(EnumType.STRING)
    private Priority priority;

    private Integer sentimentScore;

    @ManyToOne @JoinColumn(name = "user_id")
    private User createdBy;

    @ManyToOne @JoinColumn(name = "assigned_to_id")
    private User assignedTo;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    public enum Status { OPEN, AI_TRIAGED, ASSIGNED, IN_PROGRESS, PENDING_APPROVAL, RESOLVED, CLOSED }
    public enum Priority { LOW, MEDIUM, HIGH, CRITICAL }
}

