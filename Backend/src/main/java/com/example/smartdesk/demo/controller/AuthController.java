package com.example.smartdesk.demo.controller;

import com.example.smartdesk.demo.dto.AuthResponse;
import com.example.smartdesk.demo.dto.LoginRequest;
import com.example.smartdesk.demo.dto.RegisterRequest;
import com.example.smartdesk.demo.model.User;
import com.example.smartdesk.demo.repository.UserRepository;
import com.example.smartdesk.demo.security.JwtUtils;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            return ResponseEntity.badRequest().body("Email is already registered");
        }

        User user = new User();
        user.setEmail(req.email());
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setFullName(req.fullName());
        user.setProvider("LOCAL");
        
        if (req.role() != null) {
            try {
                user.setRole(User.Role.valueOf(req.role().toUpperCase()));
            } catch (IllegalArgumentException e) {
                user.setRole(User.Role.ROLE_EMPLOYEE);
            }
        } else {
            user.setRole(User.Role.ROLE_EMPLOYEE);
        }

        User saved = userRepository.save(user);
        String token = jwtUtils.generateToken(saved.getEmail());

        return ResponseEntity.ok(new AuthResponse(token, saved.getEmail(), saved.getRole().name()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email(), req.password())
        );

        User user = userRepository.findByEmail(req.email())
                .orElseThrow(() -> new RuntimeException("User not found after authentication"));

        String token = jwtUtils.generateToken(user.getEmail());

        return ResponseEntity.ok(new AuthResponse(token, user.getEmail(), user.getRole().name()));
    }
}
