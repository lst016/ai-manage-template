package com.aimanage.controller;

import com.aimanage.entity.AgentTeam;
import com.aimanage.entity.AgentTeamExecution;
import com.aimanage.entity.AgentTeamMember;
import com.aimanage.service.AgentTeamService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/agent-team")
public class AgentTeamController {
    
    @Autowired
    private AgentTeamService agentTeamService;
    
    // Team CRUD
    @PostMapping("/create")
    public AgentTeam createTeam(@RequestBody AgentTeam team) {
        return agentTeamService.createTeam(team);
    }
    
    @PutMapping("/{id}")
    public AgentTeam updateTeam(@PathVariable Long id, @RequestBody AgentTeam team) {
        return agentTeamService.updateTeam(id, team);
    }
    
    @DeleteMapping("/{id}")
    public void deleteTeam(@PathVariable Long id) {
        agentTeamService.deleteTeam(id);
    }
    
    @GetMapping("/{id}")
    public AgentTeam getTeam(@PathVariable Long id) {
        return agentTeamService.getTeam(id);
    }
    
    @GetMapping("/list")
    public List<AgentTeam> listTeams() {
        return agentTeamService.listTeams();
    }
    
    // Team Members
    @PostMapping("/{teamId}/member")
    public AgentTeamMember addMember(@PathVariable Long teamId, @RequestBody AgentTeamMember member) {
        return agentTeamService.addMember(teamId, member);
    }
    
    @DeleteMapping("/member/{memberId}")
    public void removeMember(@PathVariable Long memberId) {
        agentTeamService.removeMember(memberId);
    }
    
    @GetMapping("/{teamId}/members")
    public List<AgentTeamMember> getTeamMembers(@PathVariable Long teamId) {
        return agentTeamService.getTeamMembers(teamId);
    }
    
    @PutMapping("/member/{memberId}")
    public AgentTeamMember updateMember(@PathVariable Long memberId, @RequestBody AgentTeamMember member) {
        return agentTeamService.updateMember(memberId, member);
    }
    
    // Team Execution
    @PostMapping("/{teamId}/execute")
    public AgentTeamExecution executeTeam(@PathVariable Long teamId, @RequestParam(required = false) Long triggeredBy) {
        return agentTeamService.executeTeam(teamId, triggeredBy);
    }
    
    @GetMapping("/{teamId}/executions")
    public List<AgentTeamExecution> getTeamExecutions(@PathVariable Long teamId) {
        return agentTeamService.getTeamExecutions(teamId);
    }
    
    @GetMapping("/execution/{executionId}")
    public AgentTeamExecution getExecution(@PathVariable Long executionId) {
        return agentTeamService.getExecution(executionId);
    }
    
    @PostMapping("/execution/{executionId}/pause")
    public AgentTeamExecution pauseExecution(@PathVariable Long executionId) {
        return agentTeamService.pauseExecution(executionId);
    }
    
    @PostMapping("/execution/{executionId}/resume")
    public AgentTeamExecution resumeExecution(@PathVariable Long executionId) {
        return agentTeamService.resumeExecution(executionId);
    }
    
    @GetMapping("/{teamId}/stats")
    public Map<String, Object> getTeamStats(@PathVariable Long teamId) {
        return agentTeamService.getTeamStats(teamId);
    }
}
