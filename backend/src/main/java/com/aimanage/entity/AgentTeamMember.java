package com.aimanage.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "sys_agent_team_member")
public class AgentTeamMember {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "team_id", nullable = false)
    private Long teamId;
    
    @Column(name = "agent_id", nullable = false)
    private Long agentId;
    
    @Column(length = 50)
    private String role = "MEMBER"; // LEADER or MEMBER
    
    @Column(name = "execution_order")
    private Integer executionOrder = 0;
    
    @Column(length = 200)
    private String agentName;
    
    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getTeamId() { return teamId; }
    public void setTeamId(Long teamId) { this.teamId = teamId; }
    public Long getAgentId() { return agentId; }
    public void setAgentId(Long agentId) { this.agentId = agentId; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public Integer getExecutionOrder() { return executionOrder; }
    public void setExecutionOrder(Integer executionOrder) { this.executionOrder = executionOrder; }
    public String getAgentName() { return agentName; }
    public void setAgentName(String agentName) { this.agentName = agentName; }
}
