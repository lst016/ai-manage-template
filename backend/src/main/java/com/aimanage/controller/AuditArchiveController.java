package com.aimanage.controller;

import com.aimanage.entity.AuditArchive;
import com.aimanage.service.AuditArchiveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/audit-archive")
@CrossOrigin(origins = "*")
public class AuditArchiveController {
    
    @Autowired
    private AuditArchiveService archiveService;
    
    // ==================== Archive Endpoints ====================
    
    @GetMapping("/{tenantId}")
    public ResponseEntity<Page<AuditArchive>> getArchives(
            @PathVariable Long tenantId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "archivedAt"));
        return ResponseEntity.ok(archiveService.getArchivesByTenant(tenantId, pageRequest));
    }
    
    @GetMapping("/{tenantId}/table/{tableName}")
    public ResponseEntity<List<AuditArchive>> getArchivesByTable(
            @PathVariable Long tenantId,
            @PathVariable String tableName) {
        return ResponseEntity.ok(archiveService.getArchivesByTable(tenantId, tableName));
    }
    
    @GetMapping("/{tenantId}/batch/{archiveBatch}")
    public ResponseEntity<List<AuditArchive>> getArchivesByBatch(
            @PathVariable Long tenantId,
            @PathVariable String archiveBatch) {
        return ResponseEntity.ok(archiveService.getArchivesByBatch(tenantId, archiveBatch));
    }
    
    @GetMapping("/{tenantId}/date-range")
    public ResponseEntity<Page<AuditArchive>> getArchivesByDateRange(
            @PathVariable Long tenantId,
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "archivedAt"));
        LocalDateTime fromDt = LocalDateTime.parse(from);
        LocalDateTime toDt = LocalDateTime.parse(to);
        return ResponseEntity.ok(archiveService.getArchivesByDateRange(tenantId, fromDt, toDt, pageRequest));
    }
    
    @GetMapping("/detail/{archiveId}")
    public ResponseEntity<AuditArchive> getArchive(@PathVariable Long archiveId) {
        return archiveService.getArchive(archiveId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping("/{tenantId}")
    public ResponseEntity<AuditArchive> archiveRecord(
            @PathVariable Long tenantId,
            @RequestBody AuditArchive archive) {
        archive.setTenantId(tenantId);
        AuditArchive archived = archiveService.archiveRecord(archive);
        return ResponseEntity.ok(archived);
    }
    
    @PostMapping("/{tenantId}/batch")
    public ResponseEntity<List<AuditArchive>> batchArchive(
            @PathVariable Long tenantId,
            @RequestBody Map<String, Object> payload) {
        @SuppressWarnings("unchecked")
        List<AuditArchive> archives = (List<AuditArchive>) payload.get("archives");
        String archiveBatch = (String) payload.get("archiveBatch");
        
        if (archives == null || archives.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        
        // Set tenant ID for all
        for (AuditArchive archive : archives) {
            archive.setTenantId(tenantId);
        }
        
        List<AuditArchive> archived = archiveService.batchArchive(archives, archiveBatch);
        return ResponseEntity.ok(archived);
    }
    
    @PutMapping("/{archiveId}")
    public ResponseEntity<AuditArchive> updateArchive(
            @PathVariable Long archiveId,
            @RequestBody AuditArchive updates) {
        try {
            AuditArchive updated = archiveService.updateArchive(archiveId, updates);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{archiveId}")
    public ResponseEntity<Void> deleteArchive(@PathVariable Long archiveId) {
        archiveService.deleteArchive(archiveId);
        return ResponseEntity.ok().build();
    }
    
    // ==================== Verification Endpoints ====================
    
    @PostMapping("/{archiveId}/verify")
    public ResponseEntity<Map<String, Object>> verifyArchive(@PathVariable Long archiveId) {
        try {
            AuditArchive verified = archiveService.verifyArchive(archiveId);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "archiveId", archiveId,
                "isVerified", verified.getIsVerified(),
                "verifiedAt", verified.getVerifiedAt()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "error", e.getMessage()
            ));
        }
    }
    
    @PostMapping("/verify-all")
    public ResponseEntity<Map<String, Object>> verifyAllUnverified() {
        archiveService.verifyAllUnverified();
        return ResponseEntity.ok(Map.of("success", true, "message", "Verification completed"));
    }
    
    // ==================== Cleanup Endpoints ====================
    
    @PostMapping("/{tenantId}/cleanup")
    public ResponseEntity<Map<String, Object>> cleanupExpired(@PathVariable Long tenantId) {
        archiveService.deleteExpiredArchives(tenantId);
        return ResponseEntity.ok(Map.of("success", true, "message", "Expired archives deleted"));
    }
    
    // ==================== Statistics Endpoints ====================
    
    @GetMapping("/{tenantId}/stats")
    public ResponseEntity<Map<String, Object>> getStats(@PathVariable Long tenantId) {
        return ResponseEntity.ok(archiveService.getArchiveStats(tenantId));
    }
    
    @GetMapping("/{tenantId}/batches")
    public ResponseEntity<List<String>> getBatches(@PathVariable Long tenantId) {
        return ResponseEntity.ok(archiveService.getArchiveBatches(tenantId));
    }
    
    // ==================== Restore Endpoints ====================
    
    @GetMapping("/{archiveId}/restore")
    public ResponseEntity<?> restoreRecord(@PathVariable Long archiveId) {
        try {
            return archiveService.restoreRecord(archiveId)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/compare/{archiveId1}/{archiveId2}")
    public ResponseEntity<Map<String, Object>> compareArchives(
            @PathVariable Long archiveId1,
            @PathVariable Long archiveId2) {
        return ResponseEntity.ok(archiveService.compareArchiveVersions(archiveId1, archiveId2));
    }
}
