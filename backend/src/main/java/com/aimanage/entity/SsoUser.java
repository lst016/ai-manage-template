package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_sso_user", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"provider_id", "provider_user_id"})
})
public class SsoUser {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "provider_id", nullable = false)
    private Long providerId;
    
    @Column(name = "provider_user_id", nullable = false, length = 255)
    private String providerUserId;
    
    @Column(name = "local_user_id")
    private Long localUserId; // Linked local user
    
    @Column(name = "email", length = 255)
    private String email;
    
    @Column(name = "display_name", length = 255)
    private String displayName;
    
    @Column(name = "first_name", length = 100)
    private String firstName;
    
    @Column(name = "last_name", length = 100)
    private String lastName;
    
    @Column(name = "avatar_url", length = 500)
    private String avatarUrl;
    
    @Column(name = "groups", length = 1000)
    private String groups; // Comma-separated group names
    
    @Column(name = "raw_attributes", columnDefinition = "TEXT")
    private String rawAttributes; // JSON of raw provider attributes
    
    @Column(name = "access_token", length = 1000)
    private String accessToken; // Encrypted
    
    @Column(name = "refresh_token", length = 1000)
    private String refreshToken; // Encrypted
    
    @Column(name = "token_expires_at")
    private LocalDateTime tokenExpiresAt;
    
    @Column(name = "last_sync_at")
    private LocalDateTime lastSyncAt;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @Column(name = "is_linked")
    private Boolean isLinked = false; // Linked to local account
    
    @Column(name = "linked_at")
    private LocalDateTime linkedAt;
    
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
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getProviderId() { return providerId; }
    public void setProviderId(Long providerId) { this.providerId = providerId; }
    public String getProviderUserId() { return providerUserId; }
    public void setProviderUserId(String providerUserId) { this.providerUserId = providerUserId; }
    public Long getLocalUserId() { return localUserId; }
    public void setLocalUserId(Long localUserId) { this.localUserId = localUserId; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
    public String getGroups() { return groups; }
    public void setGroups(String groups) { this.groups = groups; }
    public String getRawAttributes() { return rawAttributes; }
    public void setRawAttributes(String rawAttributes) { this.rawAttributes = rawAttributes; }
    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }
    public LocalDateTime getTokenExpiresAt() { return tokenExpiresAt; }
    public void setTokenExpiresAt(LocalDateTime tokenExpiresAt) { this.tokenExpiresAt = tokenExpiresAt; }
    public LocalDateTime getLastSyncAt() { return lastSyncAt; }
    public void setLastSyncAt(LocalDateTime lastSyncAt) { this.lastSyncAt = lastSyncAt; }
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public Boolean getIsLinked() { return isLinked; }
    public void setIsLinked(Boolean isLinked) { this.isLinked = isLinked; }
    public LocalDateTime getLinkedAt() { return linkedAt; }
    public void setLinkedAt(LocalDateTime linkedAt) { this.linkedAt = linkedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
