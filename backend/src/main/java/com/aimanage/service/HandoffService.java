package com.aimanage.service;

import com.aimanage.dto.HandoffRequest;
import com.aimanage.dto.HandoffTicket;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class HandoffService {

    private final Map<String, HandoffTicket> tickets = new ConcurrentHashMap<>();
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd");

    /**
     * 创建转接工单
     */
    public HandoffTicket createTicket(HandoffRequest request) {
        String ticketId = generateTicketId();
        HandoffTicket ticket = new HandoffTicket();
        ticket.setTicketId(ticketId);
        ticket.setStatus("pending");
        ticket.setOriginalQuery(request.getOriginalQuery());
        ticket.setCreatedAt(LocalDateTime.now());
        ticket.setUpdatedAt(LocalDateTime.now());
        
        tickets.put(ticketId, ticket);
        
        return ticket;
    }

    /**
     * 获取工单状态
     */
    public HandoffTicket getTicket(String ticketId) {
        return tickets.get(ticketId);
    }

    /**
     * 更新工单状态
     */
    public HandoffTicket updateTicket(String ticketId, String status, String assignee, String result) {
        HandoffTicket ticket = tickets.get(ticketId);
        if (ticket != null) {
            ticket.setStatus(status);
            ticket.setAssignee(assignee);
            ticket.setResult(result);
            ticket.setUpdatedAt(LocalDateTime.now());
        }
        return ticket;
    }

    /**
     * 生成工单ID
     */
    private String generateTicketId() {
        String date = LocalDateTime.now().format(FORMATTER);
        String uuid = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return "TICKET-" + date + "-" + uuid;
    }
}
