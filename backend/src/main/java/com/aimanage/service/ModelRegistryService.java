package com.aimanage.service;

import com.aimanage.entity.ModelRegistry;
import com.aimanage.repository.ModelRegistryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ModelRegistryService {
    
    @Autowired
    private ModelRegistryRepository repository;
    
    public List<ModelRegistry> findAll() {
        return repository.findAll();
    }
    
    public List<ModelRegistry> findActive() {
        return repository.findByIsActiveTrue();
    }
    
    public ModelRegistry findById(Long id) {
        return repository.findById(id).orElse(null);
    }
    
    public ModelRegistry findByModelKey(String modelKey) {
        return repository.findByModelKey(modelKey).orElse(null);
    }
    
    public ModelRegistry create(ModelRegistry model) {
        model.setIsActive(true);
        model.setCreatedAt(LocalDateTime.now());
        model.setUpdatedAt(LocalDateTime.now());
        return repository.save(model);
    }
    
    public ModelRegistry update(Long id, ModelRegistry model) {
        ModelRegistry existing = findById(id);
        if (existing == null) return null;
        
        existing.setModelName(model.getModelName());
        existing.setProvider(model.getProvider());
        existing.setEndpoint(model.getEndpoint());
        existing.setDescription(model.getDescription());
        existing.setContextWindow(model.getContextWindow());
        existing.setCapabilities(model.getCapabilities());
        existing.setCostPer1kInput(model.getCostPer1kInput());
        existing.setCostPer1kOutput(model.getCostPer1kOutput());
        existing.setAvgLatencyMs(model.getAvgLatencyMs());
        existing.setAccuracyScore(model.getAccuracyScore());
        existing.setUpdatedAt(LocalDateTime.now());
        return repository.save(existing);
    }
    
    public void delete(Long id) {
        repository.deleteById(id);
    }
    
    public List<ModelRegistry> findByProvider(String provider) {
        return repository.findByProvider(provider);
    }
    
    public ModelRegistry toggleActive(Long id) {
        ModelRegistry model = findById(id);
        if (model != null) {
            model.setIsActive(!model.getIsActive());
            model.setUpdatedAt(LocalDateTime.now());
            return repository.save(model);
        }
        return null;
    }
    
    public ModelRegistry updateStats(Long id, int avgLatencyMs, java.math.BigDecimal accuracyScore) {
        ModelRegistry model = findById(id);
        if (model != null) {
            model.setAvgLatencyMs(avgLatencyMs);
            model.setAccuracyScore(accuracyScore);
            model.setUpdatedAt(LocalDateTime.now());
            return repository.save(model);
        }
        return null;
    }
    
    public List<ModelRegistry> compareModels(List<Long> ids) {
        return repository.findAllById(ids);
    }
}
