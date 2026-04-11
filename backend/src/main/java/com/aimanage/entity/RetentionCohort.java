package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_retention_cohort")
public class RetentionCohort {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "cohort_date", nullable = false)
    private LocalDate cohortDate;

    @Column(name = "period", length = 20, nullable = false)
    private String period;

    @Column(name = "cohort_size")
    private Long cohortSize;

    @Column(name = "retained_users")
    private Long retainedUsers;

    @Column(name = "retention_rate")
    private Double retentionRate;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public RetentionCohort() {}

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDate getCohortDate() { return cohortDate; }
    public void setCohortDate(LocalDate cohortDate) { this.cohortDate = cohortDate; }

    public String getPeriod() { return period; }
    public void setPeriod(String period) { this.period = period; }

    public Long getCohortSize() { return cohortSize; }
    public void setCohortSize(Long cohortSize) { this.cohortSize = cohortSize; }

    public Long getRetainedUsers() { return retainedUsers; }
    public void setRetainedUsers(Long retainedUsers) { this.retainedUsers = retainedUsers; }

    public Double getRetentionRate() { return retentionRate; }
    public void setRetentionRate(Double retentionRate) { this.retentionRate = retentionRate; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
