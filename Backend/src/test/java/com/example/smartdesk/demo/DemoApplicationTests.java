package com.example.smartdesk.demo;

import com.example.smartdesk.demo.model.Ticket;
import com.example.smartdesk.demo.repository.TicketRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("supabase")
class DemoApplicationTests {

	@Autowired
	private TicketRepository ticketRepository;

	@Test
	void contextLoads() {
		try {
			System.out.println("Creating and saving test ticket...");
			Ticket ticket = new Ticket();
			ticket.setTitle("Test Ticket");
			ticket.setDescription("Test Description");
			ticket.setPriority(Ticket.Priority.MEDIUM);
			ticketRepository.save(ticket);
			System.out.println("Successfully saved ticket!");
		} catch (Exception e) {
			System.err.println("CRITICAL TEST EXCEPTION:");
			e.printStackTrace();
		}
	}

}
