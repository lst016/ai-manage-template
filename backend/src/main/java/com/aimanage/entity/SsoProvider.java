package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_sso_provider")
public class SsoProvider {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;
    
    @Column(name = "provider_type", nullable = false, length = 50)
    private String providerType; // OAUTH2, SAML, LDAP, OIDC
    
    @Column(name = "provider_name", nullable = false, length = 100)
    private String providerName; // google, azure, okta, onelogin, etc.
    
    @Column(name = "client_id", length = 255)
    private String clientId;
    
    @Column(name = "client_secret", length = 500)
    private String clientSecret; // Encrypted
    
    @Column(name = "authorization_url", length = 500)
    private String authorizationUrl;
    
    @Column(name = "token_url", length = 500)
    private String tokenUrl;
    
    @Column(name = "user_info_url", length = 500)
    private String userInfoUrl;
    
    @Column(name = "jwks_uri", length = 500)
    private String jwksUri;
    
    @Column(name = "issuer", length = 255)
    private String issuer;
    
    @Column(name = "scopes", length = 500)
    private String scopes; // Comma-separated: openid,profile,email
    
    @Column(name = "redirect_uri", length = 500)
    private String redirectUri;
    
    @Column(name = "logout_url", length = 500)
    private String logoutUrl;
    
    @Column(name = "saml_metadata_url", length = 500)
    private String samlMetadataUrl;
    
    @Column(name = "saml_entity_id", length = 255)
    private String samlEntityId;
    
    @Column(name = "saml_acs_url", length = 500)
    private String samlAcsUrl;
    
    @Column(name = "attribute_mapping", columnDefinition = "TEXT")
    private String attributeMapping; // JSON: {"email": "mail", "name": "displayName"}
    
    @Column(name = "is_enabled")
    private Boolean isEnabled = true;
    
    @Column(name = "is_default")
    private Boolean isDefault = false;
    
    @Column(name = "auto_provisioning")
    private Boolean autoProvisioning = true; // Auto-create local users
    
    @Column(name = "sync_groups")
    private Boolean syncGroups = true;
    
    @Column(name = "created_by")
    private Long createdBy;
    
    @Column(name = "updated_by")
    private Long updatedBy;
    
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
    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }
    public String getProviderType() { return providerType; }
    public void setProviderType(String providerType) { this.providerType = providerType; }
    public String getProviderName() { return providerName; }
    public void setProviderName(String providerName) { this.providerName = providerName; }
    public String getClientId() { return clientId; }
    public void setClientId(String clientId) { this.clientId = clientId; }
    public String getClientSecret() { return clientSecret; }
    public void setClientSecret(String clientSecret) { this.clientSecret = clientSecret; }
    public String getAuthorizationUrl() { return authorizationUrl; }
    public void setAuthorizationUrl(String authorizationUrl) { this.authorizationUrl = authorizationUrl; }
    public String getTokenUrl() { return tokenUrl; }
    public void setTokenUrl(String tokenUrl) { this.tokenUrl = tokenUrl; }
    public String getUserInfoUrl() { return userInfoUrl; }
    public void setUserInfoUrl(String userInfoUrl) { this.userInfoUrl = userInfoUrl; }
    public String getJwksUri() { return jwksUri; }
    public void setJwksUri(String jwksUri) { this.jwksUri = jwksUri; }
    public String getIssuer() { return issuer; }
    public void setIssuer(String issuer) { this.issuer = issuer; }
    public String getScopes() { return scopes; }
    public void setScopes(String scopes) { this.scopes = scopes; }
    public String getRedirectUri() { return redirectUri; }
    public void setRedirectUri(String redirectUri) { this.redirectUri = redirectUri; }
    public String getLogoutUrl() { return logoutUrl; }
    public void setLogoutUrl(String logoutUrl) { this.logoutUrl = logoutUrl; }
    public String getSamlMetadataUrl() { return samlMetadataUrl; }
    public void setSamlMetadataUrl(String samlMetadataUrl) { this.samlMetadataUrl = samlMetadataUrl; }
    public String getSamlEntityId() { return samlEntityId; }
    public void setSamlEntityId(String samlEntityId) { this.samlEntityId = samlEntityId; }
    public String getSamlAcsUrl() { return samlAcsUrl; }
    public void setSamlAcsUrl(String samlAcsUrl) { this.samlAcsUrl = samlAcsUrl; }
    public String getAttributeMapping() { return attributeMapping; }
    public void setAttributeMapping(String attributeMapping) { this.attributeMapping = attributeMapping; }
    public Boolean getIsEnabled() { return isEnabled; }
    public void setIsEnabled(Boolean isEnabled) { this.isEnabled = isEnabled; }
    public Boolean getIsDefault() { return isDefault; }
    public void setIsDefault(Boolean isDefault) { this.isDefault = isDefault; }
    public Boolean getAutoProvisioning() { return autoProvisioning; }
    public void setAutoProvisioning(Boolean autoProvisioning) { this.autoProvisioning = autoProvisioning; }
    public Boolean getSyncGroups() { return syncGroups; }
    public void setSyncGroups(Boolean syncGroups) { this.syncGroups = syncGroups; }
    public Long getCreatedBy() { return createdBy; }
    public void setCreatedBy(Long createdBy) { this.createdBy = createdBy; }
    public Long getUpdatedBy() { return updatedBy; }
    public void setUpdatedBy(Long updatedBy) { this.updatedBy = updatedBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
