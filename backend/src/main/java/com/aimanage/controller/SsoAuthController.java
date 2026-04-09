package com.aimanage.controller;

import com.aimanage.entity.SsoProvider;
import com.aimanage.entity.SsoUser;
import com.aimanage.service.SsoAuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sso")
@CrossOrigin(origins = "*")
public class SsoAuthController {
    
    @Autowired
    private SsoAuthService ssoService;
    
    // ==================== Provider Endpoints ====================
    
    @GetMapping("/providers/{tenantId}")
    public ResponseEntity<List<SsoProvider>> getProviders(@PathVariable Long tenantId) {
        return ResponseEntity.ok(ssoService.getProvidersByTenant(tenantId));
    }
    
    @GetMapping("/providers/{tenantId}/enabled")
    public ResponseEntity<List<SsoProvider>> getEnabledProviders(@PathVariable Long tenantId) {
        return ResponseEntity.ok(ssoService.getEnabledProviders(tenantId));
    }
    
    @GetMapping("/providers/{tenantId}/default")
    public ResponseEntity<SsoProvider> getDefaultProvider(@PathVariable Long tenantId) {
        return ssoService.getDefaultProvider(tenantId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/provider/{providerId}")
    public ResponseEntity<SsoProvider> getProvider(@PathVariable Long providerId) {
        return ssoService.getProvider(providerId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping("/provider")
    public ResponseEntity<SsoProvider> createProvider(@RequestBody SsoProvider provider) {
        SsoProvider created = ssoService.createProvider(provider);
        return ResponseEntity.ok(created);
    }
    
    @PutMapping("/provider/{providerId}")
    public ResponseEntity<SsoProvider> updateProvider(
            @PathVariable Long providerId,
            @RequestBody SsoProvider updates) {
        try {
            SsoProvider updated = ssoService.updateProvider(providerId, updates);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/provider/{providerId}")
    public ResponseEntity<Void> deleteProvider(@PathVariable Long providerId) {
        ssoService.deleteProvider(providerId);
        return ResponseEntity.ok().build();
    }
    
    // ==================== SSO User Endpoints ====================
    
    @GetMapping("/users/provider/{providerId}")
    public ResponseEntity<List<SsoUser>> getUsersByProvider(@PathVariable Long providerId) {
        return ResponseEntity.ok(ssoService.getUsersByProvider(providerId));
    }
    
    @GetMapping("/users/local/{localUserId}")
    public ResponseEntity<List<SsoUser>> getUsersByLocalUser(@PathVariable Long localUserId) {
        return ResponseEntity.ok(ssoService.getUsersByLocalUser(localUserId));
    }
    
    @PostMapping("/user/link/{ssoUserId}")
    public ResponseEntity<SsoUser> linkToLocalUser(
            @PathVariable Long ssoUserId,
            @RequestBody Map<String, Long> payload) {
        try {
            Long localUserId = payload.get("localUserId");
            SsoUser linked = ssoService.linkToLocalUser(ssoUserId, localUserId);
            return ResponseEntity.ok(linked);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping("/user/unlink/{ssoUserId}")
    public ResponseEntity<Void> unlinkFromLocalUser(@PathVariable Long ssoUserId) {
        ssoService.unlinkFromLocalUser(ssoUserId);
        return ResponseEntity.ok().build();
    }
    
    // ==================== OAuth2 Authorization Flow ====================
    
    @GetMapping("/authorize/{providerId}")
    public ResponseEntity<Map<String, String>> getAuthorizationUrl(
            @PathVariable Long providerId,
            @RequestParam String state,
            @RequestParam(required = false, defaultValue = "/") String redirectPath) {
        try {
            String url = ssoService.buildAuthorizationUrl(providerId, state, redirectPath);
            return ResponseEntity.ok(Map.of("authorizationUrl", url));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @PostMapping("/callback/{providerId}/token")
    public ResponseEntity<Map<String, Object>> exchangeCodeForTokens(
            @PathVariable Long providerId,
            @RequestBody Map<String, String> payload) {
        String code = payload.get("code");
        if (code == null || code.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Authorization code is required"));
        }
        
        try {
            Map<String, Object> result = ssoService.exchangeCodeForTokens(providerId, code);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
