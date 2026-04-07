package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "sys_webhook")
public class Webhook {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    private String description;
    
    @Column(nullable = false)
    private String url;
    
    @Column(name = "http_method")
    private String httpMethod = "POST";
    
    @Column(name = "event_type") // record.created / record.updated / record.deleted / schedule.triggered / workflow.completed
    private String eventType;
    
    @Column(name = "table_name")
    private String tableName; // 关联表（可选）
    
    @Column(columnDefinition = "TEXT")
    private String headers; // JSON 自定义头
    
    @Column(columnDefinition = "TEXT")
    private String bodyTemplate; // JSON body 模板
    
    private String secret; // 签名密钥
    
    private Boolean isEnabled = true;
    
    private Boolean active = true;
    
    @Column(name = "retry_count")
    private Integer retryCount = 3;
    
    @Column(name = "created_by")
    private Long createdBy;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // Alias methods for service compatibility
    public List<String> getEventTypes() { return eventType != null ? List.of(eventType.split(",")) : List.of(); }
    public void setEventTypes(List<String> types) { this.eventType = types != null && !types.isEmpty() ? String.join(",", types) : null; }
    public Boolean getActive() { return this.active; }
    public void setActive(Boolean active) { this.active = active; this.isEnabled = active; }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public String getHttpMethod() { return httpMethod; }
    public void setHttpMethod(String httpMethod) { this.httpMethod = httpMethod; }
    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public String getHeaders() { return headers; }
    public void setHeaders(String headers) { this.headers = headers; }
    public String getBodyTemplate() { return bodyTemplate; }
    public void setBodyTemplate(String bodyTemplate) { this.bodyTemplate = bodyTemplate; }
    public String getSecret() { return secret; }
    public void setSecret(String secret) { this.secret = secret; }
    public Boolean getIsEnabled() { return isEnabled; }
    public void setIsEnabled(Boolean isEnabled) { this.isEnabled = isEnabled; }
    public Integer getRetryCount() { return retryCount; }
    public void setRetryCount(Integer retryCount) { this.retryCount = retryCount; }
    public Long getCreatedBy() { return createdBy; }
    public void setCreatedBy(Long createdBy) { this.createdBy = createdBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
