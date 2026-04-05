package com.aimanage.service;

import com.aimanage.entity.PluginRegistry;
import com.aimanage.repository.PluginRegistryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PluginService {
    
    @Autowired
    private PluginRegistryRepository pluginRepository;
    
    public List<PluginRegistry> getAllPlugins() {
        return pluginRepository.findAll();
    }
    
    public PluginRegistry getPlugin(Long id) {
        return pluginRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Plugin not found: " + id));
    }
    
    @Transactional
    public PluginRegistry registerPlugin(PluginRegistry plugin) {
        if (plugin.getCode() == null || plugin.getCode().isEmpty()) {
            throw new IllegalArgumentException("Plugin code is required");
        }
        if (pluginRepository.existsByCode(plugin.getCode())) {
            throw new IllegalArgumentException("Plugin code already exists: " + plugin.getCode());
        }
        return pluginRepository.save(plugin);
    }
    
    @Transactional
    public PluginRegistry updatePlugin(Long id, PluginRegistry pluginData) {
        PluginRegistry plugin = pluginRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Plugin not found: " + id));
        
        if (pluginData.getName() != null) plugin.setName(pluginData.getName());
        if (pluginData.getVersion() != null) plugin.setVersion(pluginData.getVersion());
        if (pluginData.getDescription() != null) plugin.setDescription(pluginData.getDescription());
        if (pluginData.getPluginType() != null) plugin.setPluginType(pluginData.getPluginType());
        if (pluginData.getConfigSchema() != null) plugin.setConfigSchema(pluginData.getConfigSchema());
        if (pluginData.getEnabled() != null) plugin.setEnabled(pluginData.getEnabled());
        
        return pluginRepository.save(plugin);
    }
    
    @Transactional
    public void deletePlugin(Long id) {
        if (!pluginRepository.existsById(id)) {
            throw new RuntimeException("Plugin not found: " + id);
        }
        pluginRepository.deleteById(id);
    }
    
    public List<PluginRegistry> getPluginsByType(String type) {
        return pluginRepository.findByPluginType(type);
    }
}
