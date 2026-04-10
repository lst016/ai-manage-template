package com.aimanage.service;

import com.aimanage.entity.ApiVersion;
import com.aimanage.entity.ApiDeprecation;
import com.aimanage.entity.RateLimitTier;
import com.aimanage.repository.ApiVersionRepository;
import com.aimanage.repository.ApiDeprecationRepository;
import com.aimanage.repository.RateLimitTierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ApiLifecycleService {
    
    @Autowired
    private ApiVersionRepository versionRepository;
    
    @Autowired
    private ApiDeprecationRepository deprecationRepository;
    
    @Autowired
    private RateLimitTierRepository tierRepository;
    
    public List<Map<String, Object>> listVersions() {
        return versionRepository.findAll().stream().map(this::toMapVersion).collect(Collectors.toList());
    }
    
    public Map<String, Object> createVersion(Map<String, Object> params) {
        ApiVersion av = new ApiVersion();
        av.setApiName((String) params.get("apiName"));
        av.setVersion((String) params.get("version"));
        av.setChangelog((String) params.get("changelog"));
        if (params.get("deprecationDate") != null)
            av.setDeprecationDate(LocalDate.parse((String) params.get("deprecationDate")));
        if (params.get("retirementDate") != null)
            av.setRetirementDate(LocalDate.parse((String) params.get("retirementDate")));
        av = versionRepository.save(av);
        return toMapVersion(av);
    }
    
    public Map<String, Object> deprecateApi(Map<String, Object> params) {
        Long versionId = ((Number) params.get("apiVersionId")).longValue();
        ApiVersion av = versionRepository.findById(versionId)
            .orElseThrow(() -> new RuntimeException("API Version not found"));
        av.setStatus("DEPRECATED");
        versionRepository.save(av);
        
        ApiDeprecation dep = new ApiDeprecation();
        dep.setApiVersionId(versionId);
        dep.setApiPath((String) params.get("apiPath"));
        if (params.get("sunsetDate") != null)
            dep.setSunsetDate(LocalDate.parse((String) params.get("sunsetDate")));
        dep.setDeprecationReason((String) params.get("reason"));
        dep.setMigrationGuide((String) params.get("migrationGuide"));
        dep = deprecationRepository.save(dep);
        
        Map<String, Object> result = new HashMap<>();
        result.put("id", dep.getId());
        result.put("apiVersionId", dep.getApiVersionId());
        result.put("apiPath", dep.getApiPath());
        result.put("sunsetDate", dep.getSunsetDate());
        result.put("deprecationReason", dep.getDeprecationReason());
        return result;
    }
    
    public Map<String, Object> getTierForApiKey(String apiKey) {
        // Mock: 根据 apiKey 返回 tier
        RateLimitTier tier = tierRepository.findByTierName("STANDARD")
            .orElseGet(() -> {
                RateLimitTier defaultTier = new RateLimitTier("STANDARD", 1000, 50, 10);
                return tierRepository.save(defaultTier);
            });
        Map<String, Object> result = new HashMap<>();
        result.put("tierName", tier.getTierName());
        result.put("requestsPerHour", tier.getRequestsPerHour());
        result.put("burstLimit", tier.getBurstLimit());
        result.put("concurrentLimit", tier.getConcurrentLimit());
        return result;
    }
    
    public List<Map<String, Object>> listDeprecatedApis() {
        return deprecationRepository.findAll().stream().map(dep -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", dep.getId());
            m.put("apiVersionId", dep.getApiVersionId());
            m.put("apiPath", dep.getApiPath());
            m.put("sunsetDate", dep.getSunsetDate());
            m.put("deprecationReason", dep.getDeprecationReason());
            m.put("migrationGuide", dep.getMigrationGuide());
            m.put("noticeSent", dep.getNoticeSent());
            return m;
        }).collect(Collectors.toList());
    }
    
    private Map<String, Object> toMapVersion(ApiVersion av) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", av.getId());
        m.put("apiName", av.getApiName());
        m.put("version", av.getVersion());
        m.put("status", av.getStatus());
        m.put("deprecationDate", av.getDeprecationDate());
        m.put("retirementDate", av.getRetirementDate());
        m.put("changelog", av.getChangelog());
        m.put("createdAt", av.getCreatedAt());
        return m;
    }
}
