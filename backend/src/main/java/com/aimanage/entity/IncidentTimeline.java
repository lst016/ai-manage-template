package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_incident_timeline")
public class IncidentTimeline {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "incident_id", nullable = false)
    private Long incidentId;
    
    @Column(name = "timeline_type", nullable = false, length = 30)
    private String timelineType;
    
    @Column(name = "content", columnDefinition = "TEXT")
    private String content;
    
    @Column(name = "old_value", length = 200)
    private String oldValue;
    
    @Column(name = "new_value", length = 200)
    private String newValue;
    
    @Column(name = "actor_id")
    private Long actorId;
    
    @Column(name = "actor_name", length = 100)
    private String actorName;
    
    @Column(name = "is_internal")
    private Boolean isInternal = false;
    
    @Column(name = "attachments", length = 1000)
    private String attachments;
    
    @Column(name = "user_id")
    private Long userId = 0L;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getIncidentId() { return incidentId; }
    public void setIncidentId(Long incidentId) { this.incidentId = incidentId; }
    public String getTimelineType() { return timelineType; }
    public void setTimelineType(String timelineType) { this.timelineType = timelineType; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getOldValue() { return oldValue; }
    public void setOldValue(String oldValue) { this.oldValue = oldValue; }
    public String getNewValue() { return newValue; }
    public void setNewValue(String newValue) { this.newValue = newValue; }
    public Long getActorId() { return actorId; }
    public void setActorId(Long actorId) { this.actorId = actorId; }
    public String getActorName() { return actorName; }
    public void setActorName(String actorName) { this.actorName = actorName; }
    public Boolean getIsInternal() { return isInternal; }
    public void setIsInternal(Boolean isInternal) { this.isInternal = isInternal; }
    public String getAttachments() { return attachments; }
    public void setAttachments(String attachments) { this.attachments = attachments; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
