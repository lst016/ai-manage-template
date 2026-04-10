package com.aimanage.controller;

import com.aimanage.entity.PromptTemplate;
import com.aimanage.service.PromptTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/prompt-template")
@CrossOrigin(origins = "*")
public class PromptTemplateController {
    
    @Autowired
    private PromptTemplateService service;
    
    @GetMapping("/list")
    public ResponseEntity<?> list() {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.findAll()));
    }
    
    @GetMapping("/active")
    public ResponseEntity<?> active() {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.findActive()));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<?> get(@PathVariable Long id) {
        PromptTemplate template = service.findById(id);
        if (template == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of("code", 0, "data", template));
    }
    
    @PostMapping("/create")
    public ResponseEntity<?> create(@RequestBody PromptTemplate template) {
        PromptTemplate created = service.create(template);
        return ResponseEntity.ok(Map.of("code", 0, "data", created, "message", "创建成功"));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody PromptTemplate template) {
        PromptTemplate updated = service.update(id, template);
        if (updated == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of("code", 0, "data", updated, "message", "更新成功"));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("code", 0, "message", "删除成功"));
    }
    
    @GetMapping("/category/{category}")
    public ResponseEntity<?> byCategory(@PathVariable String category) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.findByCategory(category)));
    }
    
    @GetMapping("/search")
    public ResponseEntity<?> search(@RequestParam String keyword) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.search(keyword)));
    }
    
    @PostMapping("/{id}/toggle")
    public ResponseEntity<?> toggle(@PathVariable Long id) {
        PromptTemplate toggled = service.toggleActive(id);
        return ResponseEntity.ok(Map.of("code", 0, "data", toggled, "message", "状态切换成功"));
    }
    
    @PostMapping("/{id}/render")
    public ResponseEntity<?> render(@PathVariable Long id, @RequestBody Map<String, String> variables) {
        String rendered = service.renderTemplate(id, variables);
        if (rendered == null) {
            return ResponseEntity.notFound().build();
        }
        int tokens = service.estimateTokens(rendered);
        return ResponseEntity.ok(Map.of("code", 0, "data", Map.of("content", rendered, "estimatedTokens", tokens)));
    }
}
