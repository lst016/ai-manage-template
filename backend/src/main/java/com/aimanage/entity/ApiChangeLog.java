package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_api_change_log")
public class ApiChangeLog {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "api_path", nullable = false, length = 200)
    private String apiPath;
    
    @Column(name = "api_method", length = 10)
    private String apiMethod;
    
    @Column(name = "api_version", length = 20)
    private String apiVersion;
    
    @Column(name = "change_type", nullable = false, length = 20)
    private String changeType;
    
    @Column(name = "change_summary", length = 500)
    private String changeSummary;
    
    @Column(name = "old_schema", columnDefinition = "TEXT")
    private String oldSchema;
    
    @Column(name = "new_schema", columnDefinition = "TEXT")
    private String newSchema;
    
    @Column(name = "field_changes", columnDefinition = "JSON")
    private String fieldChanges;
    
    @Column(name = "breaking_change")
    private Boolean breakingChange = false;
    
    @Column(name = "deprecation_date")
    private LocalDate deprecationDate;
    
    @Column(name = "sunset_date")
    private LocalDate sunsetDate;
    
    @Column(name = "change_reason", length = 500)
    private String changeReason;
    
    @Column(name = "changed_by", length = 100)
    private String changedBy;
    
    @Column(name = "changelog_url", length = 500)
    private String changelogUrl;
    
    @Column(name = "affected_clients", length = 500)
    private String affectedClients;
    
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
    public String getApiPath() { return apiPath; }
    public void setApiPath(String apiPath) { this.apiPath = apiPath; }
    public String getApiMethod() { return apiMethod; }
    public void setApiMethod(String apiMethod) { this.apiMethod = apiMethod; }
    public String getApiVersion() { return apiVersion; }
    public void setApiVersion(String apiVersion) { this.apiVersion = apiVersion; }
    public String getChangeType() { return changeType; }
    public void setChangeType(String changeType) { this.changeType = changeType; }
    public String getChangeSummary() { return changeSummary; }
    public void setChangeSummary(String changeSummary) { this.changeSummary = changeSummary; }
    public String getOldSchema() { return oldSchema; }
    public void setOldSchema(String oldSchema) { this.oldSchema = oldSchema; }
    public String getNewSchema() { return newSchema; }
    public void setNewSchema(String newSchema) { this.newSchema = newSchema; }
    public String getFieldChanges() { return fieldChanges; }
    public void setFieldChanges(String fieldChanges) { this.fieldChanges = fieldChanges; }
    public Boolean getBreakingChange() { return breakingChange; }
    public void setBreakingChange(Boolean breakingChange) { this.breakingChange = breakingChange; }
    public LocalDate getDeprecationDate() { return deprecationDate; }
    public void setDeprecationDate(LocalDate deprecationDate) { this.deprecationDate = deprecationDate; }
    public LocalDate getSunsetDate() { return sunsetDate; }
    public void setSunsetDate(LocalDate sunsetDate) { this.sunsetDate = sunsetDate; }
    public String getChangeReason() { return changeReason; }
    public void setChangeReason(String changeReason) { this.changeReason = changeReason; }
    public String getChangedBy() { return changedBy; }
    public void setChangedBy(String changedBy) { this.changedBy = changedBy; }
    public String getChangelogUrl() { return changelogUrl; }
    public void setChangelogUrl(String changelogUrl) { this.changelogUrl = changelogUrl; }
    public String getAffectedClients() { return affectedClients; }
    public void setAffectedClients(String affectedClients) { this.affectedClients = affectedClients; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
