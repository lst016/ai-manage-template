package com.aimanage.service;

import com.aimanage.entity.AgentTeam;
import com.aimanage.entity.AgentTeamExecution;
import com.aimanage.entity.AgentTeamMember;
import com.aimanage.repository.AgentTeamExecutionRepository;
import com.aimanage.repository.AgentTeamMemberRepository;
import com.aimanage.repository.AgentTeamRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class AgentTeamService {
    
    @Autowired
    private AgentTeamRepository teamRepository;
    
    @Autowired
    private AgentTeamMemberRepository memberRepository;
    
    @Autowired
    private AgentTeamExecutionRepository executionRepository;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    // Team CRUD
    public AgentTeam createTeam(AgentTeam team) {
        team.setCreatedAt(LocalDateTime.now());
        team.setUpdatedAt(LocalDateTime.now());
        return teamRepository.save(team);
    }
    
    public AgentTeam updateTeam(Long id, AgentTeam team) {
        AgentTeam existing = teamRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Team not found: " + id));
        existing.setName(team.getName());
        existing.setDescription(team.getDescription());
        existing.setOrchestrationMode(team.getOrchestrationMode());
        existing.setStatus(team.getStatus());
        existing.setUpdatedAt(LocalDateTime.now());
        return teamRepository.save(existing);
    }
    
    public void deleteTeam(Long id) {
        memberRepository.deleteByTeamId(id);
        teamRepository.deleteById(id);
    }
    
    public AgentTeam getTeam(Long id) {
        return teamRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Team not found: " + id));
    }
    
    public List<AgentTeam> listTeams() {
        return teamRepository.findAll();
    }
    
    // Team Member Management
    public AgentTeamMember addMember(Long teamId, AgentTeamMember member) {
        member.setTeamId(teamId);
        return memberRepository.save(member);
    }
    
    public void removeMember(Long memberId) {
        memberRepository.deleteById(memberId);
    }
    
    public List<AgentTeamMember> getTeamMembers(Long teamId) {
        return memberRepository.findByTeamIdOrderByExecutionOrder(teamId);
    }
    
    public AgentTeamMember updateMember(Long memberId, AgentTeamMember updated) {
        AgentTeamMember existing = memberRepository.findById(memberId)
            .orElseThrow(() -> new RuntimeException("Member not found: " + memberId));
        existing.setAgentId(updated.getAgentId());
        existing.setRole(updated.getRole());
        existing.setExecutionOrder(updated.getExecutionOrder());
        existing.setAgentName(updated.getAgentName());
        return memberRepository.save(existing);
    }
    
    // Team Execution
    public AgentTeamExecution executeTeam(Long teamId, Long triggeredBy) {
        AgentTeam team = getTeam(teamId);
        List<AgentTeamMember> members = getTeamMembers(teamId);
        
        AgentTeamExecution execution = new AgentTeamExecution();
        execution.setTeamId(teamId);
        execution.setTriggeredBy(triggeredBy);
        execution.setStartedAt(LocalDateTime.now());
        execution.setStatus("RUNNING");
        execution.setContext("{}");
        execution = executionRepository.save(execution);
        
        try {
            Map<String, Object> result = new HashMap<>();
            result.put("mode", team.getOrchestrationMode());
            result.put("members", members.size());
            
            List<Map<String, Object>> memberResults = new ArrayList<>();
            
            String mode = team.getOrchestrationMode();
            if ("SEQUENTIAL".equals(mode) || "PARALLEL".equals(mode)) {
                for (AgentTeamMember member : members) {
                    Map<String, Object> mr = new HashMap<>();
                    mr.put("agentId", member.getAgentId());
                    mr.put("agentName", member.getAgentName());
                    mr.put("status", "COMPLETED");
                    mr.put("output", "Mock output for agent " + member.getAgentId());
                    memberResults.add(mr);
                }
            } else {
                // HIERARCHICAL
                for (AgentTeamMember member : members) {
                    Map<String, Object> mr = new HashMap<>();
                    mr.put("agentId", member.getAgentId());
                    mr.put("agentName", member.getAgentName());
                    mr.put("role", member.getRole());
                    mr.put("status", "COMPLETED");
                    mr.put("output", "Mock output for agent " + member.getAgentId());
                    memberResults.add(mr);
                }
            }
            
            result.put("memberResults", memberResults);
            result.put("totalMembers", members.size());
            result.put("completedMembers", memberResults.size());
            
            execution.setResult(objectMapper.writeValueAsString(result));
            execution.setStatus("COMPLETED");
            execution.setCompletedAt(LocalDateTime.now());
        } catch (Exception e) {
            execution.setStatus("FAILED");
            execution.setErrorMessage(e.getMessage());
            execution.setCompletedAt(LocalDateTime.now());
        }
        
        return executionRepository.save(execution);
    }
    
    public List<AgentTeamExecution> getTeamExecutions(Long teamId) {
        return executionRepository.findByTeamIdOrderByStartedAtDesc(teamId);
    }
    
    public AgentTeamExecution getExecution(Long executionId) {
        return executionRepository.findById(executionId)
            .orElseThrow(() -> new RuntimeException("Execution not found: " + executionId));
    }
    
    public AgentTeamExecution pauseExecution(Long executionId) {
        AgentTeamExecution execution = getExecution(executionId);
        execution.setStatus("PAUSED");
        return executionRepository.save(execution);
    }
    
    public AgentTeamExecution resumeExecution(Long executionId) {
        AgentTeamExecution execution = getExecution(executionId);
        execution.setStatus("RUNNING");
        return executionRepository.save(execution);
    }
    
    public Map<String, Object> getTeamStats(Long teamId) {
        List<AgentTeamExecution> executions = getTeamExecutions(teamId);
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalExecutions", executions.size());
        
        long completed = executions.stream()
            .filter(e -> "COMPLETED".equals(e.getStatus()))
            .count();
        long failed = executions.stream()
            .filter(e -> "FAILED".equals(e.getStatus()))
            .count();
        
        stats.put("completed", completed);
        stats.put("failed", failed);
        stats.put("running", executions.stream()
            .filter(e -> "RUNNING".equals(e.getStatus()))
            .count());
        stats.put("paused", executions.stream()
            .filter(e -> "PAUSED".equals(e.getStatus()))
            .count());
        
        if (completed + failed > 0) {
            stats.put("successRate", (double) completed / (completed + failed) * 100);
        } else {
            stats.put("successRate", 0.0);
        }
        
        return stats;
    }
}
