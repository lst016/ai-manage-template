package com.aimanage.controller;

import com.aimanage.entity.*;
import com.aimanage.service.OrchestrationEngine;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/orchestration")
public class OrchestrationController {
    @Autowired
    private OrchestrationEngine engine;

    @PostMapping("/execute/{teamId}")
    public String execute(@PathVariable Long teamId) {
        return engine.executeTeam(teamId);
    }

    @GetMapping("/execution/{execId}/logs")
    public List<OrchestrationLog> getLogs(@PathVariable Long execId) {
        return engine.getExecutionLogs(execId);
    }

    @GetMapping("/execution/{execId}/messages")
    public List<MessageBus> getMessages(@PathVariable Long execId) {
        return engine.getMessages(execId);
    }

    @PostMapping("/message")
    public void sendMessage(@RequestBody MessageBus msg) {
        engine.sendMessage(msg.getExecutionId(), msg.getFromAgentId(), msg.getToAgentId(), msg.getContent(), msg.getMessageType());
    }
}
