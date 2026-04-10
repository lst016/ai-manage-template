package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_ai_agent_execution")
public class AiAgentExecution {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long agentId;
    private String inputMessage;
    private String outputMessage;
    private String status;
    private String errorMessage;
    private Integer durationMs;
    private Integer tokensUsed;
    private LocalDateTime createdAt;
    
    public Long getId() { return id; }
    public Long getAgentId() { return agentId; }
    public String getInputMessage() { return inputMessage; }
    public String getOutputMessage() { return outputMessage; }
    public String getStatus() { return status; }
    public String getErrorMessage() { return errorMessage; }
    public Integer getDurationMs() { return durationMs; }
    public Integer getTokensUsed() { return tokensUsed; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    
    public void setAgentId(Long agentId) { this.agentId = agentId; }
    public void setInputMessage(String inputMessage) { this.inputMessage = inputMessage; }
    public void setOutputMessage(String outputMessage) { this.outputMessage = outputMessage; }
    public void setStatus(String status) { this.status = status; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
    public void setDurationMs(Integer durationMs) { this.durationMs = durationMs; }
    public void setTokensUsed(Integer tokensUsed) { this.tokensUsed = tokensUsed; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
