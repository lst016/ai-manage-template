package com.aimanage.service;

import com.aimanage.entity.TenantConfig;
import com.aimanage.repository.TenantConfigRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class TenantConfigService {
    
    @Autowired
    private TenantConfigRepository configRepository;
    
    public List<TenantConfig> getConfigsByTenant(Long tenantId) {
        return configRepository.findByTenantId(tenantId);
    }
    
    public List<TenantConfig> getConfigsByTenantAndCategory(Long tenantId, String category) {
        return configRepository.findByTenantIdAndCategory(tenantId, category);
    }
    
    public Optional<TenantConfig> getConfig(Long tenantId, String configKey) {
        return configRepository.findByTenantIdAndConfigKey(tenantId, configKey);
    }
    
    public String getConfigValue(Long tenantId, String configKey, String defaultValue) {
        return configRepository.findByTenantIdAndConfigKey(tenantId, configKey)
                .map(TenantConfig::getConfigValue)
                .orElse(defaultValue);
    }
    
    @Transactional
    public TenantConfig saveConfig(TenantConfig config) {
        // Check if config already exists
        Optional<TenantConfig> existing = configRepository.findByTenantIdAndConfigKey(
                config.getTenantId(), config.getConfigKey());
        
        if (existing.isPresent()) {
            TenantConfig existingConfig = existing.get();
            if (existingConfig.getIsSystem() != null && existingConfig.getIsSystem()) {
                throw new IllegalStateException("Cannot modify system-level configuration");
            }
            existingConfig.setConfigValue(config.getConfigValue());
            existingConfig.setDescription(config.getDescription());
            existingConfig.setUpdatedBy(config.getUpdatedBy());
            return configRepository.save(existingConfig);
        }
        
        return configRepository.save(config);
    }
    
    @Transactional
    public void deleteConfig(Long tenantId, String configKey) {
        Optional<TenantConfig> existing = configRepository.findByTenantIdAndConfigKey(tenantId, configKey);
        if (existing.isPresent() && existing.get().getIsSystem()) {
            throw new IllegalStateException("Cannot delete system-level configuration");
        }
        configRepository.deleteByTenantIdAndConfigKey(tenantId, configKey);
    }
    
    public List<TenantConfig> getSystemConfigs() {
        return configRepository.findSystemConfigs();
    }
    
    public Map<String, String> getConfigMap(Long tenantId) {
        List<TenantConfig> configs = configRepository.findByTenantId(tenantId);
        Map<String, String> configMap = new HashMap<>();
        for (TenantConfig config : configs) {
            configMap.put(config.getConfigKey(), config.getConfigValue());
        }
        return configMap;
    }
}
