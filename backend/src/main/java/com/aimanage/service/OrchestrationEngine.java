package com.aimanage.service;

import com.aimanage.entity.*;
import com.aimanage.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class OrchestrationEngine {
    @Autowired
    private AgentTeamRepository teamRepository;

    @Autowired
    private AgentTeamMemberRepository memberRepository;

    @Autowired
    private AgentTeamExecutionRepository executionRepository;

    @Autowired
    private OrchestrationLogRepository logRepository;

    @Autowired
    private MessageBusRepository messageBusRepository;

    public String executeTeam(Long teamId) {
        AgentTeam team = teamRepository.findById(teamId).orElseThrow(() -> new RuntimeException("Team not found"));
        List<AgentTeamMember> members = memberRepository.findByTeamIdOrderByExecutionOrder(teamId);
        AgentTeamExecution exec = new AgentTeamExecution();
        exec.setTeamId(teamId);
        exec.setStatus("RUNNING");
        exec.setStartedAt(LocalDateTime.now());
        exec.setContext("{}");
        exec = executionRepository.save(exec);

        String mode = team.getOrchestrationMode();
        Map<String, Object> sharedContext = new HashMap<>();

        try {
            if ("SEQUENTIAL".equals(mode)) {
                for (AgentTeamMember member : members) {
                    sharedContext = executeAgent(member, exec.getId(), sharedContext);
                }
            } else if ("PARALLEL".equals(mode)) {
                List<Map<String, Object>> results = new ArrayList<>();
                for (AgentTeamMember member : members) {
                    results.add(executeAgent(member, exec.getId(), sharedContext));
                }
                sharedContext.put("results", results);
            } else if ("HIERARCHICAL".equals(mode)) {
                AgentTeamMember leader = members.stream().filter(m -> "LEADER".equals(m.getRole())).findFirst().orElse(members.get(0));
                sharedContext = executeAgent(leader, exec.getId(), sharedContext);
                for (AgentTeamMember member : members) {
                    if (!"LEADER".equals(member.getRole())) {
                        Map<String, Object> ctx = new HashMap<>(sharedContext);
                        ctx.put("parentOutput", sharedContext);
                        sharedContext = executeAgent(member, exec.getId(), ctx);
                    }
                }
            }
            exec.setStatus("COMPLETED");
            exec.setResult("{\"status\":\"success\",\"context\":" + toJson(sharedContext) + "}");
        } catch (Exception e) {
            exec.setStatus("FAILED");
            exec.setResult("{\"status\":\"error\",\"message\":\"" + e.getMessage() + "\"}");
        }
        exec.setCompletedAt(LocalDateTime.now());
        executionRepository.save(exec);
        return exec.getResult();
    }

    private Map<String, Object> executeAgent(AgentTeamMember member, Long executionId, Map<String, Object> context) {
        OrchestrationLog log = new OrchestrationLog();
        log.setExecutionId(executionId);
        log.setAgentId(member.getAgentId());
        log.setAgentName("Agent-" + member.getAgentId());
        log.setPhase("STARTED");
        log.setStartedAt(LocalDateTime.now());
        logRepository.save(log);

        // Simulate agent execution
        Map<String, Object> result = new HashMap<>();
        result.put("agentId", member.getAgentId());
        result.put("output", "Completed task for agent " + member.getAgentId());
        result.put("timestamp", LocalDateTime.now().toString());

        log.setPhase("COMPLETED");
        log.setCompletedAt(LocalDateTime.now());
        log.setOutput(toJson(result));
        logRepository.save(log);

        return result;
    }

    public List<OrchestrationLog> getExecutionLogs(Long executionId) {
        return logRepository.findByExecutionIdOrderByStartedAt(executionId);
    }

    public void sendMessage(Long executionId, Long fromAgentId, Long toAgentId, String content, String type) {
        MessageBus msg = new MessageBus();
        msg.setExecutionId(executionId);
        msg.setFromAgentId(fromAgentId);
        msg.setToAgentId(toAgentId);
        msg.setContent(content);
        msg.setMessageType(type);
        msg.setCreatedAt(LocalDateTime.now());
        messageBusRepository.save(msg);
    }

    public List<MessageBus> getMessages(Long executionId) {
        return messageBusRepository.findByExecutionIdOrderByCreatedAt(executionId);
    }

    private String toJson(Map<String, Object> map) {
        StringBuilder sb = new StringBuilder("{");
        map.forEach((k, v) -> {
            if (sb.length() > 1) sb.append(",");
            sb.append("\"").append(k).append("\":\"").append(v).append("\"");
        });
        sb.append("}");
        return sb.toString();
    }
}
