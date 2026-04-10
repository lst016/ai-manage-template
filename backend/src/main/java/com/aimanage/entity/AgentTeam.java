package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_agent_team")
public class AgentTeam {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String name;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "orchestration_mode", length = 20)
    private String orchestrationMode = "SEQUENTIAL"; // SEQUENTIAL, PARALLEL, HIERARCHICAL
    
    @Column(length = 20)
    private String status = "DRAFT"; // DRAFT, ACTIVE, PAUSED, STOPPED
    
    @Column(name = "created_by")
    private Long createdBy;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    // enums (for reference, actual storage is String)
    public enum OrchestrationMode { SEQUENTIAL, PARALLEL, HIERARCHICAL }
    public enum TeamStatus { DRAFT, ACTIVE, PAUSED, STOPPED }
    
    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getOrchestrationMode() { return orchestrationMode; }
    public void setOrchestrationMode(String orchestrationMode) { this.orchestrationMode = orchestrationMode; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Long getCreatedBy() { return createdBy; }
    public void setCreatedBy(Long createdBy) { this.createdBy = createdBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
