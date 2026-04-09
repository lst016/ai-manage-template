package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_sso_user_link")
public class SsoUserLink {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(name = "provider_type", nullable = false, length = 50)
    private String providerType; // OAuth2, SAML2
    
    @Column(name = "provider_name", length = 100)
    private String providerName; // google, github, okta, etc.
    
    @Column(name = "provider_user_id", nullable = false, length = 255)
    private String providerUserId;
    
    @Column(name = "provider_email", length = 255)
    private String providerEmail;
    
    @Column(name = "provider_nickname", length = 100)
    private String providerNickname;
    
    @Column(name = "provider_avatar", length = 500)
    private String providerAvatar;
    
    @Column(name = "access_token", length = 1000)
    private String accessToken; // encrypted
    
    @Column(name = "refresh_token", length = 1000)
    private String refreshToken; // encrypted
    
    @Column(name = "token_expires_at")
    private LocalDateTime tokenExpiresAt;
    
    @Column(name = "linked_at", nullable = false)
    private LocalDateTime linkedAt;
    
    @Column(name = "unlinked_at")
    private LocalDateTime unlinkedAt;
    
    @Column(name = "active", nullable = false)
    private Boolean active = true;
    
    @PrePersist
    protected void onCreate() {
        linkedAt = LocalDateTime.now();
    }
    
    // getters & setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getProviderType() { return providerType; }
    public void setProviderType(String providerType) { this.providerType = providerType; }
    public String getProviderName() { return providerName; }
    public void setProviderName(String providerName) { this.providerName = providerName; }
    public String getProviderUserId() { return providerUserId; }
    public void setProviderUserId(String providerUserId) { this.providerUserId = providerUserId; }
    public String getProviderEmail() { return providerEmail; }
    public void setProviderEmail(String providerEmail) { this.providerEmail = providerEmail; }
    public String getProviderNickname() { return providerNickname; }
    public void setProviderNickname(String providerNickname) { this.providerNickname = providerNickname; }
    public String getProviderAvatar() { return providerAvatar; }
    public void setProviderAvatar(String providerAvatar) { this.providerAvatar = providerAvatar; }
    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }
    public LocalDateTime getTokenExpiresAt() { return tokenExpiresAt; }
    public void setTokenExpiresAt(LocalDateTime tokenExpiresAt) { this.tokenExpiresAt = tokenExpiresAt; }
    public LocalDateTime getLinkedAt() { return linkedAt; }
    public void setLinkedAt(LocalDateTime linkedAt) { this.linkedAt = linkedAt; }
    public LocalDateTime getUnlinkedAt() { return unlinkedAt; }
    public void setUnlinkedAt(LocalDateTime unlinkedAt) { this.unlinkedAt = unlinkedAt; }
    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
