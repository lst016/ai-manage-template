package com.aimanage.service;

import com.aimanage.entity.ComplianceExport;
import com.aimanage.entity.ExportTemplate;
import com.aimanage.repository.ComplianceExportRepository;
import com.aimanage.repository.ExportTemplateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class ComplianceExportService {
    
    @Autowired
    private ComplianceExportRepository exportRepository;
    
    @Autowired
    private ExportTemplateRepository templateRepository;
    
    // ==================== Export Operations ====================
    
    public List<ComplianceExport> getExportsByTenant(Long tenantId) {
        return exportRepository.findByTenantIdOrderByCreatedAtDesc(tenantId);
    }
    
    public List<ComplianceExport> getExportsByTenantAndStatus(Long tenantId, String status) {
        return exportRepository.findByTenantIdAndStatus(tenantId, status);
    }
    
    public List<ComplianceExport> getExportsByTenantAndType(Long tenantId, String exportType) {
        return exportRepository.findByTenantIdAndExportType(tenantId, exportType);
    }
    
    public Optional<ComplianceExport> getExport(Long exportId) {
        return exportRepository.findById(exportId);
    }
    
    @Transactional
    public ComplianceExport createExportRequest(ComplianceExport export) {
        export.setStatus("PENDING");
        export.setDownloadCount(0);
        
        // Calculate expiration based on retention days
        if (export.getRetentionDays() != null && export.getRetentionDays() > 0) {
            export.setExpiresAt(LocalDateTime.now().plusDays(export.getRetentionDays()));
        }
        
        return exportRepository.save(export);
    }
    
    @Transactional
    public ComplianceExport updateExportStatus(Long exportId, String status, String errorMessage) {
        Optional<ComplianceExport> existing = exportRepository.findById(exportId);
        if (existing.isEmpty()) {
            throw new IllegalArgumentException("Export not found");
        }
        
        ComplianceExport export = existing.get();
        export.setStatus(status);
        
        if ("COMPLETED".equals(status)) {
            export.setGeneratedAt(LocalDateTime.now());
        } else if ("FAILED".equals(status)) {
            export.setErrorMessage(errorMessage);
        }
        
        return exportRepository.save(export);
    }
    
    @Transactional
    public ComplianceExport approveExport(Long exportId, Long approvedBy) {
        Optional<ComplianceExport> existing = exportRepository.findById(exportId);
        if (existing.isEmpty()) {
            throw new IllegalArgumentException("Export not found");
        }
        
        ComplianceExport export = existing.get();
        export.setApprovedBy(approvedBy);
        export.setApprovedAt(LocalDateTime.now());
        
        return exportRepository.save(export);
    }
    
    @Transactional
    public ComplianceExport markAsProcessing(Long exportId) {
        return updateExportStatus(exportId, "PROCESSING", null);
    }
    
    @Transactional
    public ComplianceExport completeExport(Long exportId, String filePath, Long fileSize, Integer recordCount) {
        Optional<ComplianceExport> existing = exportRepository.findById(exportId);
        if (existing.isEmpty()) {
            throw new IllegalArgumentException("Export not found");
        }
        
        ComplianceExport export = existing.get();
        export.setStatus("COMPLETED");
        export.setFilePath(filePath);
        export.setFileSize(fileSize);
        export.setRecordCount(recordCount);
        export.setGeneratedAt(LocalDateTime.now());
        
        return exportRepository.save(export);
    }
    
    @Transactional
    public ComplianceExport recordDownload(Long exportId, Long downloadedBy) {
        Optional<ComplianceExport> existing = exportRepository.findById(exportId);
        if (existing.isEmpty()) {
            throw new IllegalArgumentException("Export not found");
        }
        
        ComplianceExport export = existing.get();
        export.setDownloadCount(export.getDownloadCount() + 1);
        export.setDownloadedAt(LocalDateTime.now());
        export.setDownloadedBy(downloadedBy);
        
        return exportRepository.save(export);
    }
    
    @Transactional
    public void deleteExport(Long exportId) {
        exportRepository.deleteById(exportId);
    }
    
    @Transactional
    public void cleanupExpiredExports(Long tenantId) {
        List<ComplianceExport> expired = exportRepository.findExpiredExports(tenantId, LocalDateTime.now());
        for (ComplianceExport export : expired) {
            // In production, also delete the actual file from storage
            exportRepository.delete(export);
        }
    }
    
    // ==================== Template Operations ====================
    
    public List<ExportTemplate> getTemplatesByTenant(Long tenantId) {
        return templateRepository.findByTenantId(tenantId);
    }
    
    public List<ExportTemplate> getAvailableTemplates(Long tenantId) {
        return templateRepository.findAvailableForTenant(tenantId);
    }
    
    public List<ExportTemplate> getTemplatesByType(Long tenantId, String templateType) {
        return templateRepository.findByTenantIdAndTemplateType(tenantId, templateType);
    }
    
    public Optional<ExportTemplate> getTemplate(Long templateId) {
        return templateRepository.findById(templateId);
    }
    
    @Transactional
    public ExportTemplate createTemplate(ExportTemplate template) {
        if (template.getVersion() == null) {
            template.setVersion(1);
        }
        if (template.getUsageCount() == null) {
            template.setUsageCount(0);
        }
        return templateRepository.save(template);
    }
    
    @Transactional
    public ExportTemplate updateTemplate(Long templateId, ExportTemplate updates) {
        Optional<ExportTemplate> existing = templateRepository.findById(templateId);
        if (existing.isEmpty()) {
            throw new IllegalArgumentException("Template not found");
        }
        
        ExportTemplate template = existing.get();
        if (template.getIsSystem() != null && template.getIsSystem()) {
            throw new IllegalStateException("Cannot modify system template");
        }
        
        if (updates.getTemplateName() != null) template.setTemplateName(updates.getTemplateName());
        if (updates.getTemplateType() != null) template.setTemplateType(updates.getTemplateType());
        if (updates.getDescription() != null) template.setDescription(updates.getDescription());
        if (updates.getTemplateConfig() != null) template.setTemplateConfig(updates.getTemplateConfig());
        if (updates.getSections() != null) template.setSections(updates.getSections());
        if (updates.getFilters() != null) template.setFilters(updates.getFilters());
        if (updates.getFormatOptions() != null) template.setFormatOptions(updates.getFormatOptions());
        if (updates.getIsShared() != null) template.setIsShared(updates.getIsShared());
        if (updates.getIsActive() != null) template.setIsActive(updates.getIsActive());
        template.setUpdatedBy(updates.getUpdatedBy());
        
        return templateRepository.save(template);
    }
    
    @Transactional
    public void incrementTemplateUsage(Long templateId) {
        Optional<ExportTemplate> existing = templateRepository.findById(templateId);
        if (existing.isPresent()) {
            ExportTemplate template = existing.get();
            template.setUsageCount(template.getUsageCount() + 1);
            template.setLastUsedAt(LocalDateTime.now());
            templateRepository.save(template);
        }
    }
    
    @Transactional
    public void deleteTemplate(Long templateId) {
        Optional<ExportTemplate> existing = templateRepository.findById(templateId);
        if (existing.isPresent() && existing.get().getIsSystem()) {
            throw new IllegalStateException("Cannot delete system template");
        }
        templateRepository.deleteById(templateId);
    }
    
    // ==================== Statistics ====================
    
    public Map<String, Object> getExportStats(Long tenantId) {
        Map<String, Object> stats = new HashMap<>();
        
        stats.put("totalExports", exportRepository.count());
        stats.put("pendingExports", exportRepository.countByTenantAndStatus(tenantId, "PENDING"));
        stats.put("processingExports", exportRepository.countByTenantAndStatus(tenantId, "PROCESSING"));
        stats.put("completedExports", exportRepository.countByTenantAndStatus(tenantId, "COMPLETED"));
        stats.put("failedExports", exportRepository.countByTenantAndStatus(tenantId, "FAILED"));
        
        return stats;
    }
}
