package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_incident_postmortem")
public class IncidentPostmortem {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "incident_id", nullable = false, unique = true)
    private Long incidentId;
    
    @Column(name = "incident_title", length = 200)
    private String incidentTitle;
    
    @Column(name = "summary", columnDefinition = "TEXT")
    private String summary;
    
    @Column(name = "impact", length = 500)
    private String impact;
    
    @Column(name = "root_cause", columnDefinition = "TEXT")
    private String rootCause;
    
    @Column(name = "timeline_detail", columnDefinition = "TEXT")
    private String timelineDetail;
    
    @Column(name = "lessons_learned", columnDefinition = "TEXT")
    private String lessonsLearned;
    
    @Column(name = "action_items", columnDefinition = "JSON")
    private String actionItems;
    
    @Column(name = "contributing_factors", length = 500)
    private String contributingFactors;
    
    @Column(name = "detection_method", length = 100)
    private String detectionMethod;
    
    @Column(name = "time_to_detect_minutes")
    private Integer timeToDetectMinutes;
    
    @Column(name = "time_to_resolve_minutes")
    private Integer timeToResolveMinutes;
    
    @Column(name = "status", length = 20)
    private String status = "DRAFT";
    
    @Column(name = "author_id")
    private Long authorId;
    
    @Column(name = "author_name", length = 100)
    private String authorName;
    
    @Column(name = "reviewer_id")
    private Long reviewerId;
    
    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;
    
    @Column(name = "published_at")
    private LocalDateTime publishedAt;
    
    @Column(name = "user_id")
    private Long userId = 0L;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getIncidentId() { return incidentId; }
    public void setIncidentId(Long incidentId) { this.incidentId = incidentId; }
    public String getIncidentTitle() { return incidentTitle; }
    public void setIncidentTitle(String incidentTitle) { this.incidentTitle = incidentTitle; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getImpact() { return impact; }
    public void setImpact(String impact) { this.impact = impact; }
    public String getRootCause() { return rootCause; }
    public void setRootCause(String rootCause) { this.rootCause = rootCause; }
    public String getTimelineDetail() { return timelineDetail; }
    public void setTimelineDetail(String timelineDetail) { this.timelineDetail = timelineDetail; }
    public String getLessonsLearned() { return lessonsLearned; }
    public void setLessonsLearned(String lessonsLearned) { this.lessonsLearned = lessonsLearned; }
    public String getActionItems() { return actionItems; }
    public void setActionItems(String actionItems) { this.actionItems = actionItems; }
    public String getContributingFactors() { return contributingFactors; }
    public void setContributingFactors(String contributingFactors) { this.contributingFactors = contributingFactors; }
    public String getDetectionMethod() { return detectionMethod; }
    public void setDetectionMethod(String detectionMethod) { this.detectionMethod = detectionMethod; }
    public Integer getTimeToDetectMinutes() { return timeToDetectMinutes; }
    public void setTimeToDetectMinutes(Integer timeToDetectMinutes) { this.timeToDetectMinutes = timeToDetectMinutes; }
    public Integer getTimeToResolveMinutes() { return timeToResolveMinutes; }
    public void setTimeToResolveMinutes(Integer timeToResolveMinutes) { this.timeToResolveMinutes = timeToResolveMinutes; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Long getAuthorId() { return authorId; }
    public void setAuthorId(Long authorId) { this.authorId = authorId; }
    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }
    public Long getReviewerId() { return reviewerId; }
    public void setReviewerId(Long reviewerId) { this.reviewerId = reviewerId; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
    public LocalDateTime getPublishedAt() { return publishedAt; }
    public void setPublishedAt(LocalDateTime publishedAt) { this.publishedAt = publishedAt; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
