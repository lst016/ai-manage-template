package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_flag_metrics")
public class FlagMetrics {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "flag_key", nullable = false, length = 100)
    private String flagKey;
    
    @Column(name = "user_id", length = 100)
    private String userId;
    
    @Column(name = "session_id", length = 100)
    private String sessionId;
    
    @Column(name = "exposure_value", length = 100)
    private String exposureValue;
    
    @Column(name = "conversion_value", length = 100)
    private String conversionValue;
    
    @Column(name = "variant", length = 50)
    private String variant;
    
    @Column(name = "exposure_time")
    private LocalDateTime exposureTime;
    
    @Column(name = "conversion_time")
    private LocalDateTime conversionTime;
    
    @Column(name = "metadata", length = 500)
    private String metadata;
    
    @PrePersist
    protected void onCreate() {
        if (exposureTime == null) {
            exposureTime = LocalDateTime.now();
        }
    }
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFlagKey() { return flagKey; }
    public void setFlagKey(String flagKey) { this.flagKey = flagKey; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }
    public String getExposureValue() { return exposureValue; }
    public void setExposureValue(String exposureValue) { this.exposureValue = exposureValue; }
    public String getConversionValue() { return conversionValue; }
    public void setConversionValue(String conversionValue) { this.conversionValue = conversionValue; }
    public String getVariant() { return variant; }
    public void setVariant(String variant) { this.variant = variant; }
    public LocalDateTime getExposureTime() { return exposureTime; }
    public void setExposureTime(LocalDateTime exposureTime) { this.exposureTime = exposureTime; }
    public LocalDateTime getConversionTime() { return conversionTime; }
    public void setConversionTime(LocalDateTime conversionTime) { this.conversionTime = conversionTime; }
    public String getMetadata() { return metadata; }
    public void setMetadata(String metadata) { this.metadata = metadata; }
}
