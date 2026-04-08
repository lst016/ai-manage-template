package com.aimanage.controller;

import com.aimanage.entity.ReportTemplate;
import com.aimanage.service.ReportTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/report-template")
@CrossOrigin(origins = "*")
public class ReportTemplateController {

    @Autowired
    private ReportTemplateService templateService;

    @GetMapping("/list")
    public Result<List<ReportTemplate>> list() {
        return Result.success(templateService.list());
    }

    @GetMapping("/{id}")
    public Result<ReportTemplate> getById(@PathVariable Long id) {
        return templateService.getById(id)
                .map(template -> Result.success(template))
                .orElse(Result.error("Template not found"));
    }

    @PostMapping("/create")
    public Result<ReportTemplate> create(@RequestBody ReportTemplate template) {
        ReportTemplate created = templateService.create(template);
        return Result.success(created);
    }

    @PutMapping("/{id}")
    public Result<ReportTemplate> update(@PathVariable Long id, @RequestBody ReportTemplate template) {
        template.setId(id);
        ReportTemplate updated = templateService.update(template);
        return updated != null ? Result.success(updated) : Result.error("Update failed");
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        templateService.delete(id);
        return Result.success(null);
    }

    @GetMapping("/{id}/preview")
    public Result<Map<String, Object>> preview(@PathVariable Long id) {
        Map<String, Object> result = templateService.preview(id);
        if ((Boolean) result.get("success")) {
            return Result.success(result);
        } else {
            return Result.error((String) result.get("message"));
        }
    }
}
