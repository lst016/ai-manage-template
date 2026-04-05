package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "config_feedback")
public class ConfigFeedback {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "page_key", length = 100)
    private String pageKey;
    
    @Column(name = "user_id", length = 100)
    private String userId;
    
    @Column(name = "feedback_type", length = 20)
    private String feedbackType;  // 'accept' | 'modify' | 'reject'
    
    @Column(name = "rating")
    private Integer rating;  // 1-5
    
    @Column(name = "ai_config_snapshot", columnDefinition = "TEXT")
    private String aiConfigSnapshot;
    
    @Column(name = "final_config_snapshot", columnDefinition = "TEXT")
    private String finalConfigSnapshot;
    
    @Column(name = "modifications", columnDefinition = "TEXT")
    private String modifications;
    
    @Column(name = "feedback_time")
    private LocalDateTime feedbackTime;
    
    @Column(name = "template_id", length = 50)
    private String templateId;
    
    @Column(name = "comment", columnDefinition = "TEXT")
    private String comment;
    
    @PrePersist
    protected void onCreate() {
        if (feedbackTime == null) {
            feedbackTime = LocalDateTime.now();
        }
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getPageKey() { return pageKey; }
    public void setPageKey(String pageKey) { this.pageKey = pageKey; }
    
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    
    public String getFeedbackType() { return feedbackType; }
    public void setFeedbackType(String feedbackType) { this.feedbackType = feedbackType; }
    
    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }
    
    public String getAiConfigSnapshot() { return aiConfigSnapshot; }
    public void setAiConfigSnapshot(String aiConfigSnapshot) { this.aiConfigSnapshot = aiConfigSnapshot; }
    
    public String getFinalConfigSnapshot() { return finalConfigSnapshot; }
    public void setFinalConfigSnapshot(String finalConfigSnapshot) { this.finalConfigSnapshot = finalConfigSnapshot; }
    
    public String getModifications() { return modifications; }
    public void setModifications(String modifications) { this.modifications = modifications; }
    
    public LocalDateTime getFeedbackTime() { return feedbackTime; }
    public void setFeedbackTime(LocalDateTime feedbackTime) { this.feedbackTime = feedbackTime; }
    
    public String getTemplateId() { return templateId; }
    public void setTemplateId(String templateId) { this.templateId = templateId; }
    
    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
}
