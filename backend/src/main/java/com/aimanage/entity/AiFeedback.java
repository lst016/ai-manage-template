package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_ai_feedback")
public class AiFeedback {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id")
    private Long userId;
    
    @Column(name = "query_text", columnDefinition = "TEXT")
    private String queryText;
    
    @Column(name = "ai_response", columnDefinition = "TEXT")
    private String responseText;
    
    @Column(name = "rating")
    private Integer rating;
    
    @Column(name = "feedback_type")
    private String feedbackType;
    
    @Column(columnDefinition = "TEXT")
    private String comment;
    
    @Column(name = "query_params", columnDefinition = "TEXT")
    private String queryParams;
    
    @Column(name = "table_name")
    private String tableName;
    
    @Column(name = "execution_time_ms")
    private Long executionTimeMs;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // Getters
    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public String getQueryText() { return queryText; }
    public String getResponseText() { return responseText; }
    public Integer getRating() { return rating; }
    public String getFeedbackType() { return feedbackType; }
    public String getComment() { return comment; }
    public String getQueryParams() { return queryParams; }
    public String getTableName() { return tableName; }
    public Long getExecutionTimeMs() { return executionTimeMs; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    // Setters
    public void setId(Long id) { this.id = id; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setQueryText(String queryText) { this.queryText = queryText; }
    public void setResponseText(String responseText) { this.responseText = responseText; }
    public void setRating(Integer rating) { this.rating = rating; }
    public void setFeedbackType(String feedbackType) { this.feedbackType = feedbackType; }
    public void setComment(String comment) { this.comment = comment; }
    public void setQueryParams(String queryParams) { this.queryParams = queryParams; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public void setExecutionTimeMs(Long executionTimeMs) { this.executionTimeMs = executionTimeMs; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
