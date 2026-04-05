package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 页面配置版本历史实体
 * 每次 page_config 更新时自动创建版本快照
 */
@Entity
@Table(name = "page_config_version")
public class PageConfigVersion {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "page_key", nullable = false, length = 100)
    private String pageKey;
    
    @Column(nullable = false)
    private Integer version;
    
    @Column(name = "config_snapshot", columnDefinition = "JSON", nullable = false)
    private String configSnapshot;
    
    @Column(name = "change_type", length = 20)
    private String changeType;  // 'create' | 'update' | 'rollback' | 'import'
    
    @Column(name = "created_by", length = 100)
    private String createdBy;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getPageKey() { return pageKey; }
    public void setPageKey(String pageKey) { this.pageKey = pageKey; }
    
    public Integer getVersion() { return version; }
    public void setVersion(Integer version) { this.version = version; }
    
    public String getConfigSnapshot() { return configSnapshot; }
    public void setConfigSnapshot(String configSnapshot) { this.configSnapshot = configSnapshot; }
    
    public String getChangeType() { return changeType; }
    public void setChangeType(String changeType) { this.changeType = changeType; }
    
    public String getCreatedBy() { return createdBy; }
    public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
