package com.aimanage.controller;

import com.aimanage.entity.*;
import com.aimanage.service.AgentTeamService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/agent-team")
public class AgentTeamController {
    @Autowired
    private AgentTeamService teamService;

    @GetMapping("/list")
    public List<AgentTeam> list() {
        return teamService.listTeams();
    }

    @GetMapping("/{id}")
    public AgentTeam get(@PathVariable Long id) {
        return teamService.getTeam(id).orElse(null);
    }

    @PostMapping("/create")
    public AgentTeam create(@RequestBody AgentTeam team) {
        return teamService.createTeam(team);
    }

    @PutMapping("/{id}")
    public AgentTeam update(@PathVariable Long id, @RequestBody AgentTeam team) {
        return teamService.updateTeam(id, team);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        teamService.deleteTeam(id);
    }

    @GetMapping("/{teamId}/members")
    public List<AgentTeamMember> getMembers(@PathVariable Long teamId) {
        return teamService.getTeamMembers(teamId);
    }

    @PostMapping("/{teamId}/member")
    public AgentTeamMember addMember(@PathVariable Long teamId, @RequestBody AgentTeamMember member) {
        return teamService.addMember(teamId, member);
    }

    @DeleteMapping("/member/{memberId}")
    public void removeMember(@PathVariable Long memberId) {
        teamService.removeMember(memberId);
    }

    @PostMapping("/{teamId}/execute")
    public AgentTeamExecution startExecution(@PathVariable Long teamId) {
        return teamService.startExecution(teamId);
    }

    @PutMapping("/execution/{execId}/complete")
    public AgentTeamExecution completeExecution(@PathVariable Long execId, @RequestBody java.util.Map<String, String> body) {
        return teamService.completeExecution(execId, body.get("result"));
    }

    @GetMapping("/{teamId}/executions")
    public List<AgentTeamExecution> getExecutions(@PathVariable Long teamId) {
        return teamService.getExecutionHistory(teamId);
    }
}
