package com.aimanage.repository;

import com.aimanage.entity.AuditArchive;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuditArchiveRepository extends JpaRepository<AuditArchive, Long> {
    
    Page<AuditArchive> findByTenantIdOrderByArchivedAtDesc(Long tenantId, Pageable pageable);
    
    List<AuditArchive> findByTenantIdAndTableName(Long tenantId, String tableName);
    
    List<AuditArchive> findByTenantIdAndArchiveBatch(Long tenantId, String archiveBatch);
    
    List<AuditArchive> findByOriginalId(Long originalId);
    
    @Query("SELECT a FROM AuditArchive a WHERE a.tenantId = :tenantId AND a.archivedAt BETWEEN :from AND :to ORDER BY a.archivedAt DESC")
    Page<AuditArchive> findByTenantIdAndDateRange(
            @Param("tenantId") Long tenantId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to,
            Pageable pageable);
    
    @Query("SELECT a FROM AuditArchive a WHERE a.retentionUntil IS NOT NULL AND a.retentionUntil < :now")
    List<AuditArchive> findExpiredArchives(@Param("now") LocalDateTime now);
    
    @Query("SELECT a FROM AuditArchive a WHERE a.isVerified = false")
    List<AuditArchive> findUnverifiedArchives();
    
    @Query("SELECT DISTINCT a.archiveBatch FROM AuditArchive a WHERE a.tenantId = :tenantId")
    List<String> findDistinctBatchesByTenant(@Param("tenantId") Long tenantId);
    
    @Query("SELECT COUNT(a) FROM AuditArchive a WHERE a.tenantId = :tenantId")
    Long countByTenant(@Param("tenantId") Long tenantId);
    
    @Query("SELECT SUM(a.archiveSize) FROM AuditArchive a WHERE a.tenantId = :tenantId")
    Long sumArchiveSizeByTenant(@Param("tenantId") Long tenantId);
}
