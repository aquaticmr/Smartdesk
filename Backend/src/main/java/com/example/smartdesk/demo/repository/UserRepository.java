package com.example.smartdesk.demo.repository;

import com.example.smartdesk.demo.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * The most critical method for Security.
     * Used by JwtUtils and CustomUserDetailsService to load user data during every request.
     */
    Optional<User> findByEmail(String email);

    /**
     * Used during the Registration process.
     * Backend-heavy logic: Prevents expensive password hashing or AI processing
     * if the account already exists.
     */
    Boolean existsByEmail(String email);

    /**
     * Used for the 'Auto-Assignment' Engine.
     * When a ticket is created, the backend can query all users with 'ROLE_AGENT'
     * to determine who should handle the new ticket.
     */
    List<User> findByRole(User.Role role);

    /**
     * Used for Audit and Reporting.
     * Helps track how many users are utilizing Google OAuth2 vs Local credentials.
     */
    List<User> findByProvider(String provider);

    /**
     * Search functionality for the Admin Panel.
     * Allows searching for users by name or email with a single query.
     */
    List<User> findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(String name, String email);
}