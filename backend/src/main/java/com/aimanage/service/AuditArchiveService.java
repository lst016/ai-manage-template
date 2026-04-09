package com.aimanage.service;

import com.aimanage.entity.AuditArchive;
import com.aimanage.repository.AuditArchiveRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AuditArchiveService {
    
    @Autowired
    private AuditArchiveRepository archiveRepository;
    
    // ==================== Archive Operations ====================
    
    public Page<AuditArchive> getArchivesByTenant(Long tenantId, Pageable pageable) {
        return archiveRepository.findByTenantIdOrderByArchivedAtDesc(tenantId, pageable);
    }
    
    public List<AuditArchive> getArchivesByTable(Long tenantId, String tableName) {
        return archiveRepository.findByTenantIdAndTableName(tenantId, tableName);
    }
    
    public List<AuditArchive> getArchivesByBatch(Long tenantId, String archiveBatch) {
        return archiveRepository.findByTenantIdAndArchiveBatch(tenantId, archiveBatch);
    }
    
    public Optional<AuditArchive> getArchive(Long archiveId) {
        return archiveRepository.findById(archiveId);
    }
    
    public Page<AuditArchive> getArchivesByDateRange(
            Long tenantId, LocalDateTime from, LocalDateTime to, Pageable pageable) {
        return archiveRepository.findByTenantIdAndDateRange(tenantId, from, to, pageable);
    }
    
    @Transactional
    public AuditArchive archiveRecord(AuditArchive archive) {
        // Generate checksum for data integrity
        String checksum = generateChecksum(archive);
        archive.setChecksum(checksum);
        
        // Set retention period (default 7 years for compliance)
        if (archive.getRetentionUntil() == null) {
            archive.setRetentionUntil(LocalDateTime.now().plusYears(7));
        }
        
        return archiveRepository.save(archive);
    }
    
    @Transactional
    public List<AuditArchive> batchArchive(List<AuditArchive> archives, String archiveBatch) {
        for (AuditArchive archive : archives) {
            archive.setArchiveBatch(archiveBatch);
            archive.setChecksum(generateChecksum(archive));
            if (archive.getRetentionUntil() == null) {
                archive.setRetentionUntil(LocalDateTime.now().plusYears(7));
            }
        }
        return archiveRepository.saveAll(archives);
    }
    
    @Transactional
    public AuditArchive updateArchive(Long archiveId, AuditArchive updates) {
        Optional<AuditArchive> existing = archiveRepository.findById(archiveId);
        if (existing.isEmpty()) {
            throw new IllegalArgumentException("Archive not found");
        }
        
        AuditArchive archive = existing.get();
        if (updates.getOldValue() != null) archive.setOldValue(updates.getOldValue());
        if (updates.getNewValue() != null) archive.setNewValue(updates.getNewValue());
        if (updates.getDetails() != null) archive.setDetails(updates.getDetails());
        if (updates.getCompressionType() != null) archive.setCompressionType(updates.getCompressionType());
        if (updates.getArchiveSize() != null) archive.setArchiveSize(updates.getArchiveSize());
        if (updates.getRetentionUntil() != null) archive.setRetentionUntil(updates.getRetentionUntil());
        
        // Recalculate checksum after update
        archive.setChecksum(generateChecksum(archive));
        archive.setIsVerified(false);
        
        return archiveRepository.save(archive);
    }
    
    @Transactional
    public void deleteArchive(Long archiveId) {
        archiveRepository.deleteById(archiveId);
    }
    
    // ==================== Verification ====================
    
    @Transactional
    public AuditArchive verifyArchive(Long archiveId) {
        Optional<AuditArchive> existing = archiveRepository.findById(archiveId);
        if (existing.isEmpty()) {
            throw new IllegalArgumentException("Archive not found");
        }
        
        AuditArchive archive = existing.get();
        String currentChecksum = generateChecksum(archive);
        
        if (currentChecksum.equals(archive.getChecksum())) {
            archive.setIsVerified(true);
            archive.setVerifiedAt(LocalDateTime.now());
        } else {
            throw new IllegalStateException("Archive integrity check failed - data may have been tampered with");
        }
        
        return archiveRepository.save(archive);
    }
    
    @Transactional
    public void verifyAllUnverified() {
        List<AuditArchive> unverified = archiveRepository.findUnverifiedArchives();
        for (AuditArchive archive : unverified) {
            try {
                String currentChecksum = generateChecksum(archive);
                if (currentChecksum.equals(archive.getChecksum())) {
                    archive.setIsVerified(true);
                    archive.setVerifiedAt(LocalDateTime.now());
                }
            } catch (Exception e) {
                // Log error but continue with other archives
            }
            archiveRepository.save(archive);
        }
    }
    
    // ==================== Cleanup ====================
    
    @Transactional
    public void cleanupExpiredArchives() {
        List<AuditArchive> expired = archiveRepository.findExpiredArchives(LocalDateTime.now());
        for (AuditArchive archive : expired) {
            // In production, also delete compressed file from storage
            archiveRepository.delete(archive);
        }
    }
    
    @Transactional
    public void deleteExpiredArchives(Long tenantId) {
        List<AuditArchive> expired = archiveRepository.findExpiredArchives(LocalDateTime.now());
        // Filter by tenant
        expired.removeIf(a -> !a.getTenantId().equals(tenantId));
        for (AuditArchive archive : expired) {
            archiveRepository.delete(archive);
        }
    }
    
    // ==================== Statistics ====================
    
    public Map<String, Object> getArchiveStats(Long tenantId) {
        Map<String, Object> stats = new HashMap<>();
        
        Long totalArchives = archiveRepository.countByTenant(tenantId);
        Long totalSize = archiveRepository.sumArchiveSizeByTenant(tenantId);
        List<String> batches = archiveRepository.findDistinctBatchesByTenant(tenantId);
        
        stats.put("totalArchives", totalArchives != null ? totalArchives : 0);
        stats.put("totalArchiveSize", totalSize != null ? totalSize : 0);
        stats.put("archiveBatches", batches.size());
        stats.put("batches", batches);
        
        return stats;
    }
    
    public List<String> getArchiveBatches(Long tenantId) {
        return archiveRepository.findDistinctBatchesByTenant(tenantId);
    }
    
    // ==================== Helper Methods ====================
    
    private String generateChecksum(AuditArchive archive) {
        try {
            String data = String.join("|",
                String.valueOf(archive.getOriginalId()),
                String.valueOf(archive.getTenantId()),
                archive.getTableName(),
                archive.getOperation(),
                archive.getRecordId(),
                archive.getOldValue(),
                archive.getNewValue(),
                String.valueOf(archive.getUserId()),
                archive.getUsername()
            );
            
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(data.getBytes());
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            return UUID.randomUUID().toString(); // Fallback
        }
    }
    
    // ==================== Restore Operations ====================
    
    public Optional<AuditArchive> restoreRecord(Long archiveId) {
        Optional<AuditArchive> archive = archiveRepository.findById(archiveId);
        if (archive.isPresent() && !archive.get().getIsVerified()) {
            throw new IllegalStateException("Cannot restore unverified archive - verify integrity first");
        }
        return archive;
    }
    
    public Map<String, Object> compareArchiveVersions(Long archiveId1, Long archiveId2) {
        Optional<AuditArchive> archive1 = archiveRepository.findById(archiveId1);
        Optional<AuditArchive> archive2 = archiveRepository.findById(archiveId2);
        
        Map<String, Object> comparison = new HashMap<>();
        
        if (archive1.isPresent() && archive2.isPresent()) {
            comparison.put("archive1", archive1.get());
            comparison.put("archive2", archive2.get());
            comparison.put("sameTable", archive1.get().getTableName().equals(archive2.get().getTableName()));
            comparison.put("sameRecord", archive1.get().getRecordId().equals(archive2.get().getRecordId()));
            comparison.put("sameUser", archive1.get().getUserId().equals(archive2.get().getUserId()));
        }
        
        return comparison;
    }
}
