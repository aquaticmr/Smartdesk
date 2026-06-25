package com.example.smartdesk.demo.config;

import com.example.smartdesk.demo.model.User;
import com.example.smartdesk.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        seedAgents();
    }

    private void seedAgents() {
        List<AgentInfo> agentsToSeed = List.of(
            new AgentInfo("rohan.verma@acme.com", "Rohan Verma"),
            new AgentInfo("kavya.iyer@acme.com", "Kavya Iyer"),
            new AgentInfo("dev.malhotra@acme.com", "Dev Malhotra"),
            new AgentInfo("aditi.sharma@acme.com", "Aditi Sharma"),
            new AgentInfo("rahul.sen@acme.com", "Rahul Sen")
        );

        for (AgentInfo info : agentsToSeed) {
            User user = userRepository.findByEmail(info.email).orElse(null);
            if (user == null) {
                user = new User();
                user.setEmail(info.email);
                user.setFullName(info.name);
                user.setPassword(passwordEncoder.encode("password123")); // Default password
                user.setProvider("LOCAL");
                System.out.println("Seeded agent user: " + info.name);
            }
            user.setRole(User.Role.ROLE_AGENT);
            userRepository.save(user);
        }
    }

    private static class AgentInfo {
        String email;
        String name;

        AgentInfo(String email, String name) {
            this.email = email;
            this.name = name;
        }
    }
}
