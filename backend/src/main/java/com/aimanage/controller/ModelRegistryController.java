package com.aimanage.controller;

import com.aimanage.entity.ModelRegistry;
import com.aimanage.service.ModelRegistryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/model-registry")
@CrossOrigin(origins = "*")
public class ModelRegistryController {
    
    @Autowired
    private ModelRegistryService service;
    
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
        ModelRegistry model = service.findById(id);
        if (model == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("code", 0, "data", model));
    }
    
    @GetMapping("/key/{modelKey}")
    public ResponseEntity<?> getByKey(@PathVariable String modelKey) {
        ModelRegistry model = service.findByModelKey(modelKey);
        if (model == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("code", 0, "data", model));
    }
    
    @PostMapping("/create")
    public ResponseEntity<?> create(@RequestBody ModelRegistry model) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.create(model), "message", "创建成功"));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody ModelRegistry model) {
        ModelRegistry updated = service.update(id, model);
        if (updated == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("code", 0, "data", updated, "message", "更新成功"));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("code", 0, "message", "删除成功"));
    }
    
    @GetMapping("/provider/{provider}")
    public ResponseEntity<?> byProvider(@PathVariable String provider) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.findByProvider(provider)));
    }
    
    @PostMapping("/{id}/toggle")
    public ResponseEntity<?> toggle(@PathVariable Long id) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.toggleActive(id), "message", "状态切换成功"));
    }
    
    @PostMapping("/{id}/stats")
    public ResponseEntity<?> updateStats(@PathVariable Long id, @RequestBody Map<String, Object> stats) {
        int latency = (int) stats.get("avgLatencyMs");
        java.math.BigDecimal accuracy = new java.math.BigDecimal(stats.get("accuracyScore").toString());
        return ResponseEntity.ok(Map.of("code", 0, "data", service.updateStats(id, latency, accuracy)));
    }
    
    @PostMapping("/compare")
    public ResponseEntity<?> compare(@RequestBody List<Long> ids) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.compareModels(ids)));
    }
}
