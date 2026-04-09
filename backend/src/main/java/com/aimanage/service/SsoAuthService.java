package com.aimanage.service;

import com.aimanage.entity.SsoProvider;
import com.aimanage.entity.SsoUser;
import com.aimanage.repository.SsoProviderRepository;
import com.aimanage.repository.SsoUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class SsoAuthService {
    
    @Autowired
    private SsoProviderRepository providerRepository;
    
    @Autowired
    private SsoUserRepository userRepository;
    
    // ==================== Provider Operations ====================
    
    public List<SsoProvider> getProvidersByTenant(Long tenantId) {
        return providerRepository.findByTenantId(tenantId);
    }
    
    public List<SsoProvider> getEnabledProviders(Long tenantId) {
        return providerRepository.findByTenantIdAndIsEnabled(tenantId, true);
    }
    
    public Optional<SsoProvider> getProvider(Long providerId) {
        return providerRepository.findById(providerId);
    }
    
    public Optional<SsoProvider> getDefaultProvider(Long tenantId) {
        return providerRepository.findByTenantIdAndIsDefault(tenantId, true);
    }
    
    @Transactional
    public SsoProvider createProvider(SsoProvider provider) {
        // If this is set as default, unset other defaults
        if (provider.getIsDefault() != null && provider.getIsDefault()) {
            providerRepository.findByTenantIdAndIsDefault(provider.getTenantId(), true)
                    .ifPresent(existing -> {
                        existing.setIsDefault(false);
                        providerRepository.save(existing);
                    });
        }
        return providerRepository.save(provider);
    }
    
    @Transactional
    public SsoProvider updateProvider(Long providerId, SsoProvider updates) {
        Optional<SsoProvider> existing = providerRepository.findById(providerId);
        if (existing.isEmpty()) {
            throw new IllegalArgumentException("Provider not found");
        }
        
        SsoProvider provider = existing.get();
        
        // If setting as default, unset others
        if (updates.getIsDefault() != null && updates.getIsDefault() && 
            (provider.getIsDefault() == null || !provider.getIsDefault())) {
            providerRepository.findByTenantIdAndIsDefault(provider.getTenantId(), true)
                    .ifPresent(existingDefault -> {
                        existingDefault.setIsDefault(false);
                        providerRepository.save(existingDefault);
                    });
        }
        
        // Update fields
        if (updates.getProviderType() != null) provider.setProviderType(updates.getProviderType());
        if (updates.getProviderName() != null) provider.setProviderName(updates.getProviderName());
        if (updates.getClientId() != null) provider.setClientId(updates.getClientId());
        if (updates.getClientSecret() != null) provider.setClientSecret(updates.getClientSecret());
        if (updates.getAuthorizationUrl() != null) provider.setAuthorizationUrl(updates.getAuthorizationUrl());
        if (updates.getTokenUrl() != null) provider.setTokenUrl(updates.getTokenUrl());
        if (updates.getUserInfoUrl() != null) provider.setUserInfoUrl(updates.getUserInfoUrl());
        if (updates.getJwksUri() != null) provider.setJwksUri(updates.getJwksUri());
        if (updates.getIssuer() != null) provider.setIssuer(updates.getIssuer());
        if (updates.getScopes() != null) provider.setScopes(updates.getScopes());
        if (updates.getRedirectUri() != null) provider.setRedirectUri(updates.getRedirectUri());
        if (updates.getLogoutUrl() != null) provider.setLogoutUrl(updates.getLogoutUrl());
        if (updates.getSamlMetadataUrl() != null) provider.setSamlMetadataUrl(updates.getSamlMetadataUrl());
        if (updates.getSamlEntityId() != null) provider.setSamlEntityId(updates.getSamlEntityId());
        if (updates.getSamlAcsUrl() != null) provider.setSamlAcsUrl(updates.getSamlAcsUrl());
        if (updates.getAttributeMapping() != null) provider.setAttributeMapping(updates.getAttributeMapping());
        if (updates.getIsEnabled() != null) provider.setIsEnabled(updates.getIsEnabled());
        if (updates.getIsDefault() != null) provider.setIsDefault(updates.getIsDefault());
        if (updates.getAutoProvisioning() != null) provider.setAutoProvisioning(updates.getAutoProvisioning());
        if (updates.getSyncGroups() != null) provider.setSyncGroups(updates.getSyncGroups());
        provider.setUpdatedBy(updates.getUpdatedBy());
        
        return providerRepository.save(provider);
    }
    
    @Transactional
    public void deleteProvider(Long providerId) {
        // Delete all associated SSO users first
        userRepository.deleteByProviderId(providerId);
        providerRepository.deleteById(providerId);
    }
    
    // ==================== SSO User Operations ====================
    
    public List<SsoUser> getUsersByProvider(Long providerId) {
        return userRepository.findByProviderId(providerId);
    }
    
    public List<SsoUser> getUsersByLocalUser(Long localUserId) {
        return userRepository.findByLocalUserId(localUserId);
    }
    
    public Optional<SsoUser> getUserByProviderAndProviderUserId(Long providerId, String providerUserId) {
        return userRepository.findByProviderIdAndProviderUserId(providerId, providerUserId);
    }
    
    @Transactional
    public SsoUser createOrUpdateSsoUser(Long providerId, String providerUserId, Map<String, Object> userInfo) {
        Optional<SsoUser> existing = userRepository.findByProviderIdAndProviderUserId(providerId, providerUserId);
        
        SsoUser ssoUser;
        if (existing.isPresent()) {
            ssoUser = existing.get();
        } else {
            ssoUser = new SsoUser();
            ssoUser.setProviderId(providerId);
            ssoUser.setProviderUserId(providerUserId);
        }
        
        // Update user info from provider
        if (userInfo.containsKey("email")) ssoUser.setEmail((String) userInfo.get("email"));
        if (userInfo.containsKey("display_name")) ssoUser.setDisplayName((String) userInfo.get("display_name"));
        if (userInfo.containsKey("first_name")) ssoUser.setFirstName((String) userInfo.get("first_name"));
        if (userInfo.containsKey("last_name")) ssoUser.setLastName((String) userInfo.get("last_name"));
        if (userInfo.containsKey("avatar_url")) ssoUser.setAvatarUrl((String) userInfo.get("avatar_url"));
        if (userInfo.containsKey("groups")) ssoUser.setGroups((String) userInfo.get("groups"));
        if (userInfo.containsKey("raw_attributes")) {
            ssoUser.setRawAttributes(userInfo.get("raw_attributes").toString());
        }
        
        ssoUser.setLastSyncAt(LocalDateTime.now());
        
        return userRepository.save(ssoUser);
    }
    
    @Transactional
    public SsoUser linkToLocalUser(Long ssoUserId, Long localUserId) {
        Optional<SsoUser> existing = userRepository.findById(ssoUserId);
        if (existing.isEmpty()) {
            throw new IllegalArgumentException("SSO user not found");
        }
        
        SsoUser ssoUser = existing.get();
        ssoUser.setLocalUserId(localUserId);
        ssoUser.setIsLinked(true);
        ssoUser.setLinkedAt(LocalDateTime.now());
        
        return userRepository.save(ssoUser);
    }
    
    @Transactional
    public void unlinkFromLocalUser(Long ssoUserId) {
        Optional<SsoUser> existing = userRepository.findById(ssoUserId);
        if (existing.isPresent()) {
            SsoUser ssoUser = existing.get();
            ssoUser.setLocalUserId(null);
            ssoUser.setIsLinked(false);
            ssoUser.setLinkedAt(null);
            userRepository.save(ssoUser);
        }
    }
    
    @Transactional
    public void updateTokens(Long ssoUserId, String accessToken, String refreshToken, LocalDateTime expiresAt) {
        Optional<SsoUser> existing = userRepository.findById(ssoUserId);
        if (existing.isPresent()) {
            SsoUser ssoUser = existing.get();
            ssoUser.setAccessToken(accessToken);
            ssoUser.setRefreshToken(refreshToken);
            ssoUser.setTokenExpiresAt(expiresAt);
            userRepository.save(ssoUser);
        }
    }
    
    // ==================== OAuth2/SAML Flow Support ====================
    
    public String buildAuthorizationUrl(Long providerId, String state, String redirectPath) {
        Optional<SsoProvider> provider = providerRepository.findById(providerId);
        if (provider.isEmpty()) {
            throw new IllegalArgumentException("Provider not found");
        }
        
        SsoProvider p = provider.get();
        if (!"OAUTH2".equals(p.getProviderType()) && !"OIDC".equals(p.getProviderType())) {
            throw new IllegalStateException("Provider does not support OAuth2 authorization");
        }
        
        // Build authorization URL with required parameters
        StringBuilder url = new StringBuilder(p.getAuthorizationUrl());
        url.append("?client_id=").append(p.getClientId());
        url.append("&redirect_uri=").append(p.getRedirectUri());
        url.append("&response_type=code");
        url.append("&scope=").append(p.getScopes() != null ? p.getScopes().replace(",", "%20") : "openid%20profile%20email");
        url.append("&state=").append(state);
        
        return url.toString();
    }
    
    public Map<String, Object> exchangeCodeForTokens(Long providerId, String code) {
        Optional<SsoProvider> provider = providerRepository.findById(providerId);
        if (provider.isEmpty()) {
            throw new IllegalArgumentException("Provider not found");
        }
        
        // This would typically make an HTTP request to the token endpoint
        // For now, return a placeholder - actual implementation would use RestTemplate or WebClient
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Token exchange would happen here with provider: " + providerId);
        
        return result;
    }
}
