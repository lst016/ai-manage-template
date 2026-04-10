package com.aimanage.service;

import com.aimanage.entity.*;
import com.aimanage.repository.*;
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

    public AgentTeam createTeam(AgentTeam team) {
        team.setCreatedAt(LocalDateTime.now());
        team.setUpdatedAt(LocalDateTime.now());
        if (team.getStatus() == null) team.setStatus("DRAFT");
        return teamRepository.save(team);
    }

    public AgentTeam updateTeam(Long id, AgentTeam team) {
        team.setId(id);
        team.setUpdatedAt(LocalDateTime.now());
        return teamRepository.save(team);
    }

    public void deleteTeam(Long id) {
        memberRepository.deleteByTeamId(id);
        teamRepository.deleteById(id);
    }

    public List<AgentTeam> listTeams() {
        return teamRepository.findAll();
    }

    public Optional<AgentTeam> getTeam(Long id) {
        return teamRepository.findById(id);
    }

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

    public AgentTeamExecution startExecution(Long teamId) {
        AgentTeamExecution exec = new AgentTeamExecution();
        exec.setTeamId(teamId);
        exec.setStatus("RUNNING");
        exec.setStartedAt(LocalDateTime.now());
        return executionRepository.save(exec);
    }

    public AgentTeamExecution completeExecution(Long execId, String result) {
        AgentTeamExecution exec = executionRepository.findById(execId).orElseThrow();
        exec.setStatus("COMPLETED");
        exec.setCompletedAt(LocalDateTime.now());
        exec.setResult(result);
        return executionRepository.save(exec);
    }

    public List<AgentTeamExecution> getExecutionHistory(Long teamId) {
        return executionRepository.findByTeamIdOrderByStartedAtDesc(teamId);
    }
}
