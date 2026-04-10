package com.aimanage.controller;

import com.aimanage.service.DataClassificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/data-classification")
public class DataClassificationController {
    
    @Autowired
    private DataClassificationService service;
    
    @GetMapping("/list")
    public Result<List<Map<String, Object>>> list(@RequestParam(required = false) Long tenantId) {
        return Result.success(service.listClassifications(tenantId != null ? tenantId : 0L));
    }
    
    @PostMapping("/create")
    public Result<Map<String, Object>> create(@RequestBody Map<String, Object> params) {
        return Result.success(service.createClassification(params));
    }
    
    @PutMapping("/{id}")
    public Result<Map<String, Object>> update(@PathVariable Long id, @RequestBody Map<String, Object> params) {
        return Result.success(service.updateClassification(id, params));
    }
    
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        service.deleteClassification(id);
        return Result.success(null);
    }
    
    @PostMapping("/scan/{tableName}")
    public Result<List<Map<String, Object>>> scan(@PathVariable String tableName) {
        return Result.success(service.scanSensitiveFields(tableName));
    }
    
    @GetMapping("/labels")
    public Result<List<Map<String, Object>>> labels() {
        return Result.success(service.listLabels());
    }
}
