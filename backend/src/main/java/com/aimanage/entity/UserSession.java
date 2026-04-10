package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_user_session")
public class UserSession {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "session_key", nullable = false, unique = true, length = 100)
    private String sessionKey;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(name = "user_name", length = 100)
    private String userName;
    
    @Column(name = "device_type", length = 20)
    private String deviceType;
    
    @Column(name = "browser", length = 100)
    private String browser;
    
    @Column(name = "os", length = 50)
    private String os;
    
    @Column(name = "client_ip", length = 50)
    private String clientIp;
    
    @Column(name = "location", length = 200)
    private String location;
    
    @Column(name = "login_at", nullable = false)
    private LocalDateTime loginAt;
    
    @Column(name = "last_active_at")
    private LocalDateTime lastActiveAt;
    
    @Column(name = "expires_at")
    private LocalDateTime expiresAt;
    
    @Column(name = "max_duration_hours")
    private Integer maxDurationHours = 8;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @Column(name = "force_logout")
    private Boolean forceLogout = false;
    
    @Column(name = "force_logout_reason", length = 200)
    private String forceLogoutReason;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (loginAt == null) loginAt = LocalDateTime.now();
        if (lastActiveAt == null) lastActiveAt = LocalDateTime.now();
    }
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSessionKey() { return sessionKey; }
    public void setSessionKey(String sessionKey) { this.sessionKey = sessionKey; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public String getDeviceType() { return deviceType; }
    public void setDeviceType(String deviceType) { this.deviceType = deviceType; }
    public String getBrowser() { return browser; }
    public void setBrowser(String browser) { this.browser = browser; }
    public String getOs() { return os; }
    public void setOs(String os) { this.os = os; }
    public String getClientIp() { return clientIp; }
    public void setClientIp(String clientIp) { this.clientIp = clientIp; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public LocalDateTime getLoginAt() { return loginAt; }
    public void setLoginAt(LocalDateTime loginAt) { this.loginAt = loginAt; }
    public LocalDateTime getLastActiveAt() { return lastActiveAt; }
    public void setLastActiveAt(LocalDateTime lastActiveAt) { this.lastActiveAt = lastActiveAt; }
    public LocalDateTime getExpiresAt() { return expiresAt; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }
    public Integer getMaxDurationHours() { return maxDurationHours; }
    public void setMaxDurationHours(Integer maxDurationHours) { this.maxDurationHours = maxDurationHours; }
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public Boolean getForceLogout() { return forceLogout; }
    public void setForceLogout(Boolean forceLogout) { this.forceLogout = forceLogout; }
    public String getForceLogoutReason() { return forceLogoutReason; }
    public void setForceLogoutReason(String forceLogoutReason) { this.forceLogoutReason = forceLogoutReason; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
