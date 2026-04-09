package com.aimanage.controller;

import com.aimanage.entity.ComplianceExport;
import com.aimanage.entity.ExportTemplate;
import com.aimanage.service.ComplianceExportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/compliance-export")
@CrossOrigin(origins = "*")
public class ComplianceExportController {
    
    @Autowired
    private ComplianceExportService exportService;
    
    // ==================== Export Endpoints ====================
    
    @GetMapping("/{tenantId}")
    public ResponseEntity<List<ComplianceExport>> getExports(@PathVariable Long tenantId) {
        return ResponseEntity.ok(exportService.getExportsByTenant(tenantId));
    }
    
    @GetMapping("/{tenantId}/status/{status}")
    public ResponseEntity<List<ComplianceExport>> getExportsByStatus(
            @PathVariable Long tenantId,
            @PathVariable String status) {
        return ResponseEntity.ok(exportService.getExportsByTenantAndStatus(tenantId, status));
    }
    
    @GetMapping("/{tenantId}/type/{exportType}")
    public ResponseEntity<List<ComplianceExport>> getExportsByType(
            @PathVariable Long tenantId,
            @PathVariable String exportType) {
        return ResponseEntity.ok(exportService.getExportsByTenantAndType(tenantId, exportType));
    }
    
    @GetMapping("/detail/{exportId}")
    public ResponseEntity<ComplianceExport> getExport(@PathVariable Long exportId) {
        return exportService.getExport(exportId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping("/{tenantId}")
    public ResponseEntity<ComplianceExport> createExportRequest(
            @PathVariable Long tenantId,
            @RequestBody ComplianceExport export) {
        export.setTenantId(tenantId);
        ComplianceExport created = exportService.createExportRequest(export);
        return ResponseEntity.ok(created);
    }
    
    @PutMapping("/{exportId}/status")
    public ResponseEntity<ComplianceExport> updateStatus(
            @PathVariable Long exportId,
            @RequestBody Map<String, String> payload) {
        try {
            String status = payload.get("status");
            String errorMessage = payload.get("errorMessage");
            ComplianceExport updated = exportService.updateExportStatus(exportId, status, errorMessage);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping("/{exportId}/approve")
    public ResponseEntity<ComplianceExport> approveExport(
            @PathVariable Long exportId,
            @RequestBody Map<String, Long> payload) {
        try {
            Long approvedBy = payload.get("approvedBy");
            ComplianceExport approved = exportService.approveExport(exportId, approvedBy);
            return ResponseEntity.ok(approved);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping("/{exportId}/complete")
    public ResponseEntity<ComplianceExport> completeExport(
            @PathVariable Long exportId,
            @RequestBody Map<String, Object> payload) {
        try {
            String filePath = (String) payload.get("filePath");
            Long fileSize = payload.get("fileSize") != null ? ((Number) payload.get("fileSize")).longValue() : null;
            Integer recordCount = payload.get("recordCount") != null ? ((Number) payload.get("recordCount")).intValue() : null;
            
            ComplianceExport completed = exportService.completeExport(exportId, filePath, fileSize, recordCount);
            return ResponseEntity.ok(completed);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping("/{exportId}/download")
    public ResponseEntity<ComplianceExport> recordDownload(
            @PathVariable Long exportId,
            @RequestBody Map<String, Long> payload) {
        try {
            Long downloadedBy = payload.get("downloadedBy");
            ComplianceExport recorded = exportService.recordDownload(exportId, downloadedBy);
            return ResponseEntity.ok(recorded);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{exportId}")
    public ResponseEntity<Void> deleteExport(@PathVariable Long exportId) {
        exportService.deleteExport(exportId);
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/{tenantId}/cleanup")
    public ResponseEntity<Void> cleanupExpiredExports(@PathVariable Long tenantId) {
        exportService.cleanupExpiredExports(tenantId);
        return ResponseEntity.ok().build();
    }
    
    // ==================== Template Endpoints ====================
    
    @GetMapping("/templates/{tenantId}")
    public ResponseEntity<List<ExportTemplate>> getTemplates(@PathVariable Long tenantId) {
        return ResponseEntity.ok(exportService.getTemplatesByTenant(tenantId));
    }
    
    @GetMapping("/templates/{tenantId}/available")
    public ResponseEntity<List<ExportTemplate>> getAvailableTemplates(@PathVariable Long tenantId) {
        return ResponseEntity.ok(exportService.getAvailableTemplates(tenantId));
    }
    
    @GetMapping("/templates/{tenantId}/type/{templateType}")
    public ResponseEntity<List<ExportTemplate>> getTemplatesByType(
            @PathVariable Long tenantId,
            @PathVariable String templateType) {
        return ResponseEntity.ok(exportService.getTemplatesByType(tenantId, templateType));
    }
    
    @GetMapping("/template/{templateId}")
    public ResponseEntity<ExportTemplate> getTemplate(@PathVariable Long templateId) {
        return exportService.getTemplate(templateId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping("/template/{tenantId}")
    public ResponseEntity<ExportTemplate> createTemplate(
            @PathVariable Long tenantId,
            @RequestBody ExportTemplate template) {
        template.setTenantId(tenantId);
        ExportTemplate created = exportService.createTemplate(template);
        return ResponseEntity.ok(created);
    }
    
    @PutMapping("/template/{templateId}")
    public ResponseEntity<ExportTemplate> updateTemplate(
            @PathVariable Long templateId,
            @RequestBody ExportTemplate updates) {
        try {
            ExportTemplate updated = exportService.updateTemplate(templateId, updates);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/template/{templateId}")
    public ResponseEntity<Void> deleteTemplate(@PathVariable Long templateId) {
        try {
            exportService.deleteTemplate(templateId);
            return ResponseEntity.ok().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/{tenantId}/stats")
    public ResponseEntity<Map<String, Object>> getStats(@PathVariable Long tenantId) {
        return ResponseEntity.ok(exportService.getExportStats(tenantId));
    }
}
