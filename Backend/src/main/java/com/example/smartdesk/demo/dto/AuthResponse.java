package com.example.smartdesk.demo.dto;

public record AuthResponse(
        String token,
        String email,
        String role
) {}
