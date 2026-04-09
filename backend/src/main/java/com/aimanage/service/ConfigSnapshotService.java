package com.aimanage.service;

import com.aimanage.entity.ConfigSnapshot;
import com.aimanage.repository.ConfigSnapshotRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class ConfigSnapshotService {
    
    @Autowired
    private ConfigSnapshotRepository configSnapshotRepository;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    public ConfigSnapshot createSnapshot(String name, String snapshotType, Map<String, Object> configData, String description, Long createdBy) {
        ConfigSnapshot snapshot = new ConfigSnapshot();
        snapshot.setSnapshotName(name);
        snapshot.setSnapshotType(snapshotType);
        snapshot.setDescription(description);
        snapshot.setCreatedBy(createdBy);
        snapshot.setCreatedAt(LocalDateTime.now());
        try {
            snapshot.setConfigData(objectMapper.writeValueAsString(configData));
        } catch (Exception e) {
            snapshot.setConfigData("{}");
        }
        return configSnapshotRepository.save(snapshot);
    }
    
    public List<ConfigSnapshot> listSnapshots() {
        return configSnapshotRepository.findAllByOrderByCreatedAtDesc();
    }
    
    public ConfigSnapshot getSnapshot(Long id) {
        return configSnapshotRepository.findById(id).orElse(null);
    }
    
    public Map<String, Object> getSnapshotConfig(Long id) {
        ConfigSnapshot snapshot = configSnapshotRepository.findById(id).orElse(null);
        if (snapshot != null) {
            try {
                return objectMapper.readValue(snapshot.getConfigData(), Map.class);
            } catch (Exception e) {
                return Map.of();
            }
        }
        return null;
    }
    
    public boolean deleteSnapshot(Long id) {
        if (configSnapshotRepository.existsById(id)) {
            configSnapshotRepository.deleteById(id);
            return true;
        }
        return false;
    }
    
    public List<ConfigSnapshot> getRecentSnapshots() {
        List<ConfigSnapshot> all = configSnapshotRepository.findAllByOrderByCreatedAtDesc();
        return all.size() > 5 ? all.subList(0, 5) : all;
    }
}
