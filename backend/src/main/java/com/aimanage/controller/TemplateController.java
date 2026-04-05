package com.aimanage.controller;

import com.aimanage.entity.PageTemplate;
import com.aimanage.service.TemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/template")
@CrossOrigin(origins = "*")
public class TemplateController {
    
    @Autowired
    private TemplateService templateService;
    
    @GetMapping("/list")
    public Result<List<PageTemplate>> getAllTemplates() {
        try {
            List<PageTemplate> templates = templateService.getAllTemplates();
            return Result.success(templates);
        } catch (Exception e) {
            return Result.error("获取模板列表失败: " + e.getMessage());
        }
    }
    
    @GetMapping("/category/{category}")
    public Result<List<PageTemplate>> getTemplatesByCategory(@PathVariable String category) {
        try {
            List<PageTemplate> templates = templateService.getTemplatesByCategory(category);
            return Result.success(templates);
        } catch (Exception e) {
            return Result.error("获取模板列表失败: " + e.getMessage());
        }
    }
    
    @GetMapping("/{id}")
    public Result<PageTemplate> getTemplate(@PathVariable Long id) {
        try {
            PageTemplate template = templateService.getTemplate(id);
            return Result.success(template);
        } catch (Exception e) {
            return Result.error("获取模板失败: " + e.getMessage());
        }
    }
    
    @PostMapping("/create")
    public Result<PageTemplate> createTemplate(@RequestBody PageTemplate template) {
        try {
            PageTemplate created = templateService.createTemplate(template);
            return Result.success(created);
        } catch (IllegalArgumentException e) {
            return Result.error(e.getMessage());
        } catch (Exception e) {
            return Result.error("创建模板失败: " + e.getMessage());
        }
    }
    
    @PutMapping("/{id}")
    public Result<PageTemplate> updateTemplate(@PathVariable Long id, @RequestBody PageTemplate template) {
        try {
            PageTemplate updated = templateService.updateTemplate(id, template);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error("更新模板失败: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{id}")
    public Result<Void> deleteTemplate(@PathVariable Long id) {
        try {
            templateService.deleteTemplate(id);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error("删除模板失败: " + e.getMessage());
        }
    }
    
    @PostMapping("/import")
    public Result<PageTemplate> importTemplate(@RequestBody String jsonConfig) {
        try {
            PageTemplate imported = templateService.importTemplate(jsonConfig);
            return Result.success(imported);
        } catch (Exception e) {
            return Result.error("导入模板失败: " + e.getMessage());
        }
    }
    
    @GetMapping("/export/{id}")
    public Result<String> exportTemplate(@PathVariable Long id) {
        try {
            String exported = templateService.exportTemplate(id);
            return Result.success(exported);
        } catch (Exception e) {
            return Result.error("导出模板失败: " + e.getMessage());
        }
    }
}
