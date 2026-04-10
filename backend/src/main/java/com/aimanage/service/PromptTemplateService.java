package com.aimanage.service;

import com.aimanage.entity.PromptTemplate;
import com.aimanage.repository.PromptTemplateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PromptTemplateService {
    
    @Autowired
    private PromptTemplateRepository repository;
    
    public List<PromptTemplate> findAll() {
        return repository.findAll();
    }
    
    public List<PromptTemplate> findActive() {
        return repository.findByIsActiveTrue();
    }
    
    public PromptTemplate findById(Long id) {
        return repository.findById(id).orElse(null);
    }
    
    public PromptTemplate create(PromptTemplate template) {
        template.setVersion(1);
        template.setIsActive(true);
        template.setCreatedAt(LocalDateTime.now());
        template.setUpdatedAt(LocalDateTime.now());
        return repository.save(template);
    }
    
    public PromptTemplate update(Long id, PromptTemplate template) {
        PromptTemplate existing = findById(id);
        if (existing == null) return null;
        
        existing.setName(template.getName());
        existing.setDescription(template.getDescription());
        existing.setTemplateContent(template.getTemplateContent());
        existing.setVariables(template.getVariables());
        existing.setCategory(template.getCategory());
        existing.setVersion(existing.getVersion() + 1);
        existing.setUpdatedAt(LocalDateTime.now());
        return repository.save(existing);
    }
    
    public void delete(Long id) {
        repository.deleteById(id);
    }
    
    public List<PromptTemplate> findByCategory(String category) {
        return repository.findByCategory(category);
    }
    
    public List<PromptTemplate> search(String keyword) {
        return repository.findByNameContaining(keyword);
    }
    
    public PromptTemplate toggleActive(Long id) {
        PromptTemplate template = findById(id);
        if (template != null) {
            template.setIsActive(!template.getIsActive());
            template.setUpdatedAt(LocalDateTime.now());
            return repository.save(template);
        }
        return null;
    }
    
    // 渲染模板变量
    public String renderTemplate(Long id, java.util.Map<String, String> variables) {
        PromptTemplate template = findById(id);
        if (template == null) return null;
        
        String content = template.getTemplateContent();
        for (java.util.Map.Entry<String, String> entry : variables.entrySet()) {
            content = content.replace("{{" + entry.getKey() + "}}", entry.getValue());
        }
        return content;
    }
    
    // Token 估算（简单按字符数估算，中文约2字符/token）
    public int estimateTokens(String text) {
        if (text == null) return 0;
        return text.length() / 2;
    }
}
