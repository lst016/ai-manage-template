package com.aimanage.service;

import com.aimanage.entity.PageTemplate;
import com.aimanage.repository.PageTemplateRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class TemplateService {
    
    @Autowired
    private PageTemplateRepository templateRepository;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    public List<PageTemplate> getAllTemplates() {
        return templateRepository.findAll();
    }
    
    public List<PageTemplate> getTemplatesByCategory(String category) {
        return templateRepository.findByCategory(category);
    }
    
    public PageTemplate getTemplate(Long id) {
        return templateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template not found: " + id));
    }
    
    @Transactional
    public PageTemplate createTemplate(PageTemplate template) {
        if (template.getCode() == null || template.getCode().isEmpty()) {
            throw new IllegalArgumentException("Template code is required");
        }
        if (templateRepository.existsByCode(template.getCode())) {
            throw new IllegalArgumentException("Template code already exists: " + template.getCode());
        }
        return templateRepository.save(template);
    }
    
    @Transactional
    public PageTemplate updateTemplate(Long id, PageTemplate templateData) {
        PageTemplate template = templateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template not found: " + id));
        
        if (templateData.getName() != null) template.setName(templateData.getName());
        if (templateData.getCode() != null) template.setCode(templateData.getCode());
        if (templateData.getCategory() != null) template.setCategory(templateData.getCategory());
        if (templateData.getDescription() != null) template.setDescription(templateData.getDescription());
        if (templateData.getThumbnail() != null) template.setThumbnail(templateData.getThumbnail());
        if (templateData.getConfigSnapshot() != null) template.setConfigSnapshot(templateData.getConfigSnapshot());
        if (templateData.getDatasourceSnapshot() != null) template.setDatasourceSnapshot(templateData.getDatasourceSnapshot());
        if (templateData.getTags() != null) template.setTags(templateData.getTags());
        if (templateData.getBuiltin() != null) template.setBuiltin(templateData.getBuiltin());
        
        return templateRepository.save(template);
    }
    
    @Transactional
    public void deleteTemplate(Long id) {
        if (!templateRepository.existsById(id)) {
            throw new RuntimeException("Template not found: " + id);
        }
        templateRepository.deleteById(id);
    }
    
    @Transactional
    public PageTemplate importTemplate(String jsonConfig) {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> config = objectMapper.readValue(jsonConfig, Map.class);
            
            PageTemplate template = new PageTemplate();
            template.setName((String) config.get("name"));
            template.setCode((String) config.get("code"));
            template.setCategory((String) config.get("category"));
            template.setDescription((String) config.get("description"));
            template.setThumbnail((String) config.get("thumbnail"));
            template.setTags((String) config.get("tags"));
            template.setBuiltin(false);
            
            if (config.containsKey("configSnapshot")) {
                template.setConfigSnapshot(objectMapper.writeValueAsString(config.get("configSnapshot")));
            } else {
                template.setConfigSnapshot("{}");
            }
            
            if (config.containsKey("datasourceSnapshot")) {
                template.setDatasourceSnapshot(objectMapper.writeValueAsString(config.get("datasourceSnapshot")));
            } else {
                template.setDatasourceSnapshot("{}");
            }
            
            return templateRepository.save(template);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Invalid JSON format: " + e.getMessage());
        }
    }
    
    public String exportTemplate(Long id) {
        PageTemplate template = templateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template not found: " + id));
        
        Map<String, Object> exportData = new HashMap<>();
        exportData.put("name", template.getName());
        exportData.put("code", template.getCode());
        exportData.put("category", template.getCategory());
        exportData.put("description", template.getDescription());
        exportData.put("thumbnail", template.getThumbnail());
        exportData.put("tags", template.getTags());
        
        try {
            if (template.getConfigSnapshot() != null && !template.getConfigSnapshot().isEmpty()) {
                exportData.put("configSnapshot", objectMapper.readValue(template.getConfigSnapshot(), Object.class));
            }
            if (template.getDatasourceSnapshot() != null && !template.getDatasourceSnapshot().isEmpty()) {
                exportData.put("datasourceSnapshot", objectMapper.readValue(template.getDatasourceSnapshot(), Object.class));
            }
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to parse template snapshot: " + e.getMessage());
        }
        
        try {
            return objectMapper.writeValueAsString(exportData);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to export template: " + e.getMessage());
        }
    }
}
