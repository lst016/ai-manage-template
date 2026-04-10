package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_pipeline_execution")
public class PipelineExecution {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long pipelineId;
    private String version;
    private String status;
    private String inputPayload;
    private String outputPayload;
    private Long executionTimeMs;
    private String errorMessage;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    
    public Long getId() { return id; }
    public Long getPipelineId() { return pipelineId; }
    public String getVersion() { return version; }
    public String getStatus() { return status; }
    public String getInputPayload() { return inputPayload; }
    public String getOutputPayload() { return outputPayload; }
    public Long getExecutionTimeMs() { return executionTimeMs; }
    public String getErrorMessage() { return errorMessage; }
    public LocalDateTime getStartedAt() { return startedAt; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setPipelineId(Long pipelineId) { this.pipelineId = pipelineId; }
    public void setVersion(String version) { this.version = version; }
    public void setStatus(String status) { this.status = status; }
    public void setInputPayload(String inputPayload) { this.inputPayload = inputPayload; }
    public void setOutputPayload(String outputPayload) { this.outputPayload = outputPayload; }
    public void setExecutionTimeMs(Long executionTimeMs) { this.executionTimeMs = executionTimeMs; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}
