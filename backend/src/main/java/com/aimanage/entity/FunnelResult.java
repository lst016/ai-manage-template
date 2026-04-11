package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_funnel_result")
public class FunnelResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "funnel_id", nullable = false)
    private Long funnelId;

    @Column(name = "date")
    private LocalDate date;

    @Column(name = "step_id")
    private Long stepId;

    @Column(name = "step_name", length = 200)
    private String stepName;

    @Column(name = "user_count")
    private Long userCount;

    @Column(name = "conversion_rate")
    private Double conversionRate;

    @Column(name = "dropped_users")
    private Long droppedUsers;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public FunnelResult() {}

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getFunnelId() { return funnelId; }
    public void setFunnelId(Long funnelId) { this.funnelId = funnelId; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public Long getStepId() { return stepId; }
    public void setStepId(Long stepId) { this.stepId = stepId; }

    public String getStepName() { return stepName; }
    public void setStepName(String stepName) { this.stepName = stepName; }

    public Long getUserCount() { return userCount; }
    public void setUserCount(Long userCount) { this.userCount = userCount; }

    public Double getConversionRate() { return conversionRate; }
    public void setConversionRate(Double conversionRate) { this.conversionRate = conversionRate; }

    public Long getDroppedUsers() { return droppedUsers; }
    public void setDroppedUsers(Long droppedUsers) { this.droppedUsers = droppedUsers; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
