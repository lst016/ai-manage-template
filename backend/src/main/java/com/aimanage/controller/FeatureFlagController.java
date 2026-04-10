package com.aimanage.controller;

import com.aimanage.entity.FeatureFlag;
import com.aimanage.entity.FlagMetrics;
import com.aimanage.entity.FlagTarget;
import com.aimanage.service.FeatureFlagService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feature-flag")
@CrossOrigin(origins = "*")
public class FeatureFlagController {
    
    @Autowired
    private FeatureFlagService featureFlagService;
    
    @GetMapping("/list")
    public List<FeatureFlag> listFlags() {
        return featureFlagService.listFlags();
    }
    
    @GetMapping("/enabled")
    public List<FeatureFlag> listEnabledFlags() {
        return featureFlagService.listEnabledFlags();
    }
    
    @PostMapping("/create")
    public Map<String, Object> createFlag(@RequestBody FeatureFlag flag) {
        FeatureFlag created = featureFlagService.createFlag(flag);
        return Map.of("success", true, "id", created.getId(), "flag", created);
    }
    
    @GetMapping("/{key}")
    public FeatureFlag getFlag(@PathVariable String key) {
        return featureFlagService.getFlag(key);
    }
    
    @PutMapping("/{key}")
    public Map<String, Object> updateFlag(@PathVariable String key, @RequestBody FeatureFlag flag) {
        FeatureFlag updated = featureFlagService.updateFlag(key, flag);
        return Map.of("success", true, "flag", updated);
    }
    
    @DeleteMapping("/{key}")
    public Map<String, Object> deleteFlag(@PathVariable String key) {
        featureFlagService.deleteFlag(key);
        return Map.of("success", true);
    }
    
    @GetMapping("/evaluate/{key}")
    public Map<String, Object> evaluateFlag(
            @PathVariable String key,
            @RequestParam(required = false) String userId,
            @RequestParam(required = false) String sessionId,
            @RequestParam(required = false) String ipAddress) {
        boolean enabled = featureFlagService.evaluateFlag(key, userId, sessionId, ipAddress);
        featureFlagService.trackExposure(key, userId, sessionId, enabled ? "treatment" : "control");
        return Map.of("key", key, "enabled", enabled, "userId", userId != null ? userId : "anonymous");
    }
    
    @PostMapping("/{key}/toggle")
    public Map<String, Object> toggleFlag(@PathVariable String key, @RequestBody Map<String, Boolean> body) {
        boolean enabled = body.get("enabled") != null ? body.get("enabled") : false;
        return featureFlagService.toggleFlag(key, enabled);
    }
    
    @PostMapping("/track")
    public Map<String, Object> track(@RequestBody Map<String, Object> body) {
        String flagKey = (String) body.get("flagKey");
        String userId = (String) body.get("userId");
        String sessionId = (String) body.get("sessionId");
        String type = (String) body.get("type");
        
        if ("conversion".equals(type)) {
            featureFlagService.trackConversion(flagKey, userId, (String) body.get("conversionValue"));
        } else {
            featureFlagService.trackExposure(flagKey, userId, sessionId, (String) body.get("variant"));
        }
        return Map.of("success", true);
    }
    
    @GetMapping("/stats/{key}")
    public Map<String, Object> getStats(@PathVariable String key) {
        return featureFlagService.getFlagStats(key);
    }
    
    @GetMapping("/{key}/exposures")
    public Page<FlagMetrics> getExposureLogs(
            @PathVariable String key,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return featureFlagService.getExposureLogs(key, page, size);
    }
    
    @GetMapping("/{key}/targets")
    public List<FlagTarget> getTargets(@PathVariable String key) {
        FeatureFlag flag = featureFlagService.getFlag(key);
        if (flag == null) return List.of();
        return featureFlagService.getTargets(flag.getId());
    }
    
    @PostMapping("/{key}/targets")
    public Map<String, Object> addTarget(@PathVariable String key, @RequestBody FlagTarget target) {
        FeatureFlag flag = featureFlagService.getFlag(key);
        if (flag == null) throw new IllegalArgumentException("Flag not found: " + key);
        FlagTarget created = featureFlagService.addTarget(flag.getId(), target);
        return Map.of("success", true, "id", created.getId(), "target", created);
    }
    
    @DeleteMapping("/targets/{targetId}")
    public Map<String, Object> deleteTarget(@PathVariable Long targetId) {
        featureFlagService.deleteTarget(targetId);
        return Map.of("success", true);
    }
}
