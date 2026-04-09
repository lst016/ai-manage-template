package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_plugin_version")
public class PluginVersion {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "plugin_id", nullable = false)
    private Long pluginId;
    
    @Column(nullable = false, length = 20)
    private String version;
    
    @Column(columnDefinition = "TEXT")
    private String changelog;
    
    @Column(name = "download_url", length = 500)
    private String downloadUrl;
    
    @Column(name = "is_stable")
    private Boolean isStable = false;
    
    @Column(name = "is_latest")
    private Boolean isLatest = false;
    
    @Column(name = "install_count")
    private Integer installCount = 0;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Long getPluginId() { return pluginId; }
    public void setPluginId(Long pluginId) { this.pluginId = pluginId; }
    
    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }
    
    public String getChangelog() { return changelog; }
    public void setChangelog(String changelog) { this.changelog = changelog; }
    
    public String getDownloadUrl() { return downloadUrl; }
    public void setDownloadUrl(String downloadUrl) { this.downloadUrl = downloadUrl; }
    
    public Boolean getIsStable() { return isStable; }
    public void setIsStable(Boolean isStable) { this.isStable = isStable; }
    
    public Boolean getIsLatest() { return isLatest; }
    public void setIsLatest(Boolean isLatest) { this.isLatest = isLatest; }
    
    public Integer getInstallCount() { return installCount; }
    public void setInstallCount(Integer installCount) { this.installCount = installCount; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
