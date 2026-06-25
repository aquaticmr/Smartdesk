package com.example.smartdesk.demo.service;

import com.example.smartdesk.demo.model.Ticket;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.Map;
import java.util.List;

@Service
public class AiService {

    private final RestTemplate restTemplate;
    private final String aiServiceUrl;

    public AiService(RestTemplate restTemplate, @Value("${app.ai-service-url}") String aiServiceUrl) {
        this.restTemplate = restTemplate;
        this.aiServiceUrl = aiServiceUrl;
    }

    public void saveTicketEmbedding(Long ticketId, String text) {
        try {
            String url = aiServiceUrl + "/api/ai/tickets";
            Map<String, Object> request = Map.of(
                "id", ticketId,
                "text", text
            );
            restTemplate.postForObject(url, request, Map.class);
        } catch (Exception e) {
            System.err.println("Error saving ticket embedding to AI Service: " + e.getMessage());
        }
    }

    public List<Long> getSimilarTicketIds(Long ticketId) {
        try {
            String url = aiServiceUrl + "/api/ai/tickets/" + ticketId + "/similar";
            List<?> ids = restTemplate.getForObject(url, List.class);
            if (ids != null) {
                return ids.stream()
                        .map(id -> ((Number) id).longValue())
                        .toList();
            }
        } catch (Exception e) {
            System.err.println("Error getting similar tickets from AI Service: " + e.getMessage());
        }
        return List.of();
    }

    public Ticket.Priority predictPriority(String description) {
        try {
            String url = aiServiceUrl + "/api/ai/triage";
            Map<String, String> request = Map.of("text", description);
            TriageResponse response = restTemplate.postForObject(url, request, TriageResponse.class);
            if (response != null && response.getPriority() != null) {
                return Ticket.Priority.valueOf(response.getPriority().toUpperCase());
            }
        } catch (Exception e) {
            System.err.println("Error calling Python AI Triage Service: " + e.getMessage());
        }
        
        // Fallback rule-based logic
        if (description.contains("down") || description.contains("urgent")) {
            return Ticket.Priority.CRITICAL;
        }
        return Ticket.Priority.MEDIUM;
    }

    // Helper classes for DTO deserialization
    public static class TriageResponse {
        private String priority;
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
    }
}
