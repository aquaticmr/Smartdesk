package com.example.smartdesk.demo.repository;


import com.example.smartdesk.demo.model.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    // Find history for a specific ticket ordered by newest first
    List<AuditLog> findByTicketIdOrderByTimestampDesc(Long ticketId);
}