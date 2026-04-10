package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_pipeline_version")
public class PipelineVersion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long pipelineId;
    private String version;
    private String configSnapshot;
    private String changelog;
    private LocalDateTime createdAt;
    
    public Long getId() { return id; }
    public Long getPipelineId() { return pipelineId; }
    public String getVersion() { return version; }
    public String getConfigSnapshot() { return configSnapshot; }
    public String getChangelog() { return changelog; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setPipelineId(Long pipelineId) { this.pipelineId = pipelineId; }
    public void setVersion(String version) { this.version = version; }
    public void setConfigSnapshot(String configSnapshot) { this.configSnapshot = configSnapshot; }
    public void setChangelog(String changelog) { this.changelog = changelog; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
