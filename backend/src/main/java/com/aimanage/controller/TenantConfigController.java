package com.aimanage.controller;

import com.aimanage.entity.TenantConfig;
import com.aimanage.service.TenantConfigService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tenant-config")
@CrossOrigin(origins = "*")
public class TenantConfigController {
    
    @Autowired
    private TenantConfigService configService;
    
    @GetMapping("/{tenantId}")
    public ResponseEntity<List<TenantConfig>> getConfigs(@PathVariable Long tenantId) {
        return ResponseEntity.ok(configService.getConfigsByTenant(tenantId));
    }
    
    @GetMapping("/{tenantId}/category/{category}")
    public ResponseEntity<List<TenantConfig>> getConfigsByCategory(
            @PathVariable Long tenantId,
            @PathVariable String category) {
        return ResponseEntity.ok(configService.getConfigsByTenantAndCategory(tenantId, category));
    }
    
    @GetMapping("/{tenantId}/key/{configKey}")
    public ResponseEntity<TenantConfig> getConfig(
            @PathVariable Long tenantId,
            @PathVariable String configKey) {
        return configService.getConfig(tenantId, configKey)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/{tenantId}/key/{configKey}/value")
    public ResponseEntity<Map<String, String>> getConfigValue(
            @PathVariable Long tenantId,
            @PathVariable String configKey,
            @RequestParam(required = false, defaultValue = "") String defaultValue) {
        String value = configService.getConfigValue(tenantId, configKey, defaultValue);
        return ResponseEntity.ok(Map.of("key", configKey, "value", value));
    }
    
    @PostMapping("/{tenantId}")
    public ResponseEntity<TenantConfig> saveConfig(
            @PathVariable Long tenantId,
            @RequestBody TenantConfig config) {
        try {
            config.setTenantId(tenantId);
            TenantConfig saved = configService.saveConfig(config);
            return ResponseEntity.ok(saved);
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{tenantId}/{configKey}")
    public ResponseEntity<TenantConfig> updateConfig(
            @PathVariable Long tenantId,
            @PathVariable String configKey,
            @RequestBody TenantConfig config) {
        try {
            config.setTenantId(tenantId);
            config.setConfigKey(configKey);
            TenantConfig saved = configService.saveConfig(config);
            return ResponseEntity.ok(saved);
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/{tenantId}/{configKey}")
    public ResponseEntity<Void> deleteConfig(
            @PathVariable Long tenantId,
            @PathVariable String configKey) {
        try {
            configService.deleteConfig(tenantId, configKey);
            return ResponseEntity.ok().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/system")
    public ResponseEntity<List<TenantConfig>> getSystemConfigs() {
        return ResponseEntity.ok(configService.getSystemConfigs());
    }
    
    @GetMapping("/{tenantId}/map")
    public ResponseEntity<Map<String, String>> getConfigMap(@PathVariable Long tenantId) {
        return ResponseEntity.ok(configService.getConfigMap(tenantId));
    }
}
