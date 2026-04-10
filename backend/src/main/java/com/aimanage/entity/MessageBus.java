package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_message_bus")
public class MessageBus {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "execution_id")
    private Long executionId;

    @Column(name = "from_agent_id")
    private Long fromAgentId;

    @Column(name = "to_agent_id")
    private Long toAgentId;

    @Column(columnDefinition = "TEXT")
    private String content;

    @Column(name = "message_type", length = 50)
    private String messageType; // TASK/RESPONSE/ERROR

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getExecutionId() { return executionId; }
    public void setExecutionId(Long executionId) { this.executionId = executionId; }

    public Long getFromAgentId() { return fromAgentId; }
    public void setFromAgentId(Long fromAgentId) { this.fromAgentId = fromAgentId; }

    public Long getToAgentId() { return toAgentId; }
    public void setToAgentId(Long toAgentId) { this.toAgentId = toAgentId; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getMessageType() { return messageType; }
    public void setMessageType(String messageType) { this.messageType = messageType; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
