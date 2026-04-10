package com.aimanage.service;

import com.aimanage.entity.FeatureFlag;
import com.aimanage.entity.FlagMetrics;
import com.aimanage.entity.FlagTarget;
import com.aimanage.repository.FeatureFlagRepository;
import com.aimanage.repository.FlagMetricsRepository;
import com.aimanage.repository.FlagTargetRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigInteger;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class FeatureFlagService {
    private static final Logger log = LoggerFactory.getLogger(FeatureFlagService.class);

    
    @Autowired
    private FeatureFlagRepository flagRepository;
    
    @Autowired
    private FlagTargetRepository targetRepository;
    
    @Autowired
    private FlagMetricsRepository metricsRepository;
    
    public FeatureFlag createFlag(FeatureFlag flag) {
        if (flagRepository.existsByFlagKey(flag.getFlagKey())) {
            throw new IllegalArgumentException("Flag key already exists: " + flag.getFlagKey());
        }
        log.info("Creating feature flag: {} ({})", flag.getFlagName(), flag.getFlagKey());
        return flagRepository.save(flag);
    }
    
    public FeatureFlag updateFlag(String flagKey, FeatureFlag flag) {
        FeatureFlag existing = flagRepository.findByFlagKey(flagKey)
                .orElseThrow(() -> new IllegalArgumentException("Flag not found: " + flagKey));
        
        existing.setFlagName(flag.getFlagName());
        existing.setDescription(flag.getDescription());
        existing.setFlagType(flag.getFlagType());
        existing.setDefaultValue(flag.getDefaultValue());
        existing.setEnabled(flag.getEnabled());
        existing.setRolloutPercentage(flag.getRolloutPercentage());
        existing.setEnvironment(flag.getEnvironment());
        existing.setTags(flag.getTags());
        existing.setMetadata(flag.getMetadata());
        
        log.info("Updating feature flag: {}", flagKey);
        return flagRepository.save(existing);
    }
    
    public void deleteFlag(String flagKey) {
        log.info("Deleting feature flag: {}", flagKey);
        flagRepository.findByFlagKey(flagKey).ifPresent(flag -> {
            targetRepository.findByFlagId(flag.getId()).forEach(targetRepository::delete);
            flagRepository.delete(flag);
        });
    }
    
    public FeatureFlag getFlag(String flagKey) {
        return flagRepository.findByFlagKey(flagKey).orElse(null);
    }
    
    public List<FeatureFlag> listFlags() {
        return flagRepository.findAll();
    }
    
    public List<FeatureFlag> listEnabledFlags() {
        return flagRepository.findByEnabledTrue();
    }
    
    public boolean evaluateFlag(String flagKey, String userId, String sessionId, String ipAddress) {
        FeatureFlag flag = flagRepository.findByFlagKey(flagKey).orElse(null);
        if (flag == null || !flag.getEnabled()) {
            return "true".equalsIgnoreCase(flag != null ? flag.getDefaultValue() : "false");
        }
        
        List<FlagTarget> targets = targetRepository.findByFlagIdAndEnabledTrue(flag.getId());
        
        for (FlagTarget target : targets) {
            if (matchesTarget(target, userId, sessionId, ipAddress)) {
                return "true".equalsIgnoreCase(target.getTargetValue());
            }
        }
        
        if ("BOOLEAN".equals(flag.getFlagType())) {
            return flag.getRolloutPercentage() != null && flag.getRolloutPercentage() >= 100;
        }
        
        if (flag.getRolloutPercentage() != null && flag.getRolloutPercentage() > 0) {
            int bucket = calculateBucket(flagKey, userId);
            return bucket < flag.getRolloutPercentage();
        }
        
        return "true".equalsIgnoreCase(flag.getDefaultValue());
    }
    
    private boolean matchesTarget(FlagTarget target, String userId, String sessionId, String ipAddress) {
        if (target.getTargetKey() == null) return false;
        
        switch (target.getTargetType()) {
            case "USER":
                return target.getTargetKey().equals(userId);
            case "USER_LIST":
                String[] users = target.getTargetKey().split(",");
                for (String u : users) {
                    if (u.trim().equals(userId)) return true;
                }
                return false;
            case "IP":
                return target.getTargetKey().equals(ipAddress);
            case "IP_RANGE":
                return ipAddress != null && ipAddress.startsWith(target.getTargetKey());
            case "PERCENTAGE":
                return true;
            default:
                return false;
        }
    }
    
    private int calculateBucket(String flagKey, String userId) {
        try {
            String input = flagKey + ":" + (userId != null ? userId : "anonymous");
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] digest = md.digest(input.getBytes());
            BigInteger hash = new BigInteger(1, digest);
            return Math.abs(hash.intValue() % 100);
        } catch (Exception e) {
            return (flagKey.hashCode() + (userId != null ? userId.hashCode() : 0)) % 100;
        }
    }
    
    public FlagTarget addTarget(Long flagId, FlagTarget target) {
        target.setFlagId(flagId);
        log.info("Adding target to flag {}: type={}", flagId, target.getTargetType());
        return targetRepository.save(target);
    }
    
    public void deleteTarget(Long targetId) {
        log.info("Deleting flag target: {}", targetId);
        targetRepository.deleteById(targetId);
    }
    
    public List<FlagTarget> getTargets(Long flagId) {
        return targetRepository.findByFlagIdOrderByRolloutOrderAsc(flagId);
    }
    
    public void trackExposure(String flagKey, String userId, String sessionId, String variant) {
        FlagMetrics metrics = new FlagMetrics();
        metrics.setFlagKey(flagKey);
        metrics.setUserId(userId);
        metrics.setSessionId(sessionId);
        metrics.setExposureValue(variant != null ? variant : "control");
        metrics.setExposureTime(LocalDateTime.now());
        metricsRepository.save(metrics);
        log.debug("Tracking flag exposure: {} user={} variant={}", flagKey, userId, variant);
    }
    
    public void trackConversion(String flagKey, String userId, String conversionValue) {
        FlagMetrics metrics = new FlagMetrics();
        metrics.setFlagKey(flagKey);
        metrics.setUserId(userId);
        metrics.setConversionValue(conversionValue);
        metrics.setConversionTime(LocalDateTime.now());
        metricsRepository.save(metrics);
        log.debug("Tracking flag conversion: {} user={} value={}", flagKey, userId, conversionValue);
    }
    
    public Map<String, Object> getFlagStats(String flagKey) {
        long totalExposures = metricsRepository.countByFlagKey(flagKey);
        long enabledExposures = metricsRepository.countByFlagKeyAndExposureValue(flagKey, "treatment");
        long controlExposures = metricsRepository.countByFlagKeyAndExposureValue(flagKey, "control");
        
        double conversionRate = 0.0;
        if (totalExposures > 0) {
            conversionRate = (double) enabledExposures / totalExposures * 100;
        }
        
        return Map.of(
                "flagKey", flagKey,
                "totalExposures", totalExposures,
                "enabledExposures", enabledExposures,
                "controlExposures", controlExposures,
                "conversionRate", String.format("%.2f", conversionRate) + "%"
        );
    }
    
    public Page<FlagMetrics> getExposureLogs(String flagKey, int page, int size) {
        return metricsRepository.findByFlagKeyOrderByExposureTimeDesc(flagKey, 
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "exposureTime")));
    }
    
    public Map<String, Object> toggleFlag(String flagKey, boolean enabled) {
        FeatureFlag flag = flagRepository.findByFlagKey(flagKey)
                .orElseThrow(() -> new IllegalArgumentException("Flag not found: " + flagKey));
        flag.setEnabled(enabled);
        flagRepository.save(flag);
        log.info("Flag {} toggled to {}", flagKey, enabled);
        return Map.of("success", true, "enabled", enabled);
    }
}
