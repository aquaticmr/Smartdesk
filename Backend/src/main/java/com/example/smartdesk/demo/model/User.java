package com.example.smartdesk.demo.model;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity @Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true)
    private String email;
    @JsonIgnore
    private String password;
    private String fullName;
    @Enumerated(EnumType.STRING)
    private Role role = Role.ROLE_EMPLOYEE;
    private String provider = "LOCAL"; // LOCAL or GOOGLE

    public enum Role { ROLE_EMPLOYEE, ROLE_AGENT, ROLE_ADMIN }
}