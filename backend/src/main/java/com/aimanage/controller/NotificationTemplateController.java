package com.aimanage.controller;

import com.aimanage.entity.NotificationTemplate;
import com.aimanage.service.NotificationTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notification-template")
public class NotificationTemplateController {
    
    @Autowired
    private NotificationTemplateService service;
    
    @GetMapping("/list")
    public List<NotificationTemplate> list() {
        return service.list();
    }
    
    @GetMapping("/active")
    public List<NotificationTemplate> listActive() {
        return service.listActive();
    }
    
    @PostMapping("/create")
    public NotificationTemplate create(@RequestBody NotificationTemplate template) {
        return service.create(template);
    }
    
    @PutMapping("/{id}")
    public NotificationTemplate update(@PathVariable Long id, @RequestBody NotificationTemplate template) {
        return service.update(id, template);
    }
    
    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        service.delete(id);
        return Map.of("success", true);
    }
    
    @PostMapping("/{id}/render")
    public NotificationTemplate render(@PathVariable Long id, @RequestBody Map<String, Object> variables) {
        return service.render(id, variables);
    }
}
