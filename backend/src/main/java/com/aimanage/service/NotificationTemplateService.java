package com.aimanage.service;

import com.aimanage.entity.NotificationTemplate;
import com.aimanage.repository.NotificationTemplateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class NotificationTemplateService {
    
    @Autowired
    private NotificationTemplateRepository repository;
    
    public NotificationTemplate create(NotificationTemplate template) {
        return repository.save(template);
    }
    
    public NotificationTemplate update(Long id, NotificationTemplate updates) {
        NotificationTemplate existing = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Template not found: " + id));
        if (updates.getName() != null) existing.setName(updates.getName());
        if (updates.getType() != null) existing.setType(updates.getType());
        if (updates.getSubject() != null) existing.setSubject(updates.getSubject());
        if (updates.getContent() != null) existing.setContent(updates.getContent());
        if (updates.getVariables() != null) existing.setVariables(updates.getVariables());
        if (updates.getIsActive() != null) existing.setIsActive(updates.getIsActive());
        return repository.save(existing);
    }
    
    public void delete(Long id) {
        repository.deleteById(id);
    }
    
    public List<NotificationTemplate> list() {
        return repository.findAll();
    }
    
    public List<NotificationTemplate> listActive() {
        return repository.findByIsActiveTrue();
    }
    
    public NotificationTemplate render(Long id, Map<String, Object> variables) {
        NotificationTemplate template = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Template not found: " + id));
        String content = template.getContent();
        String subject = template.getSubject();
        for (Map.Entry<String, Object> entry : variables.entrySet()) {
            String placeholder = "{{" + entry.getKey() + "}}";
            String value = entry.getValue() != null ? entry.getValue().toString() : "";
            content = content.replace(placeholder, value);
            if (subject != null) {
                subject = subject.replace(placeholder, value);
            }
        }
        NotificationTemplate rendered = new NotificationTemplate();
        rendered.setContent(content);
        rendered.setSubject(subject);
        rendered.setType(template.getType());
        return rendered;
    }
}
