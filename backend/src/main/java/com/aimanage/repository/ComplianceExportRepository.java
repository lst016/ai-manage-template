package com.aimanage.repository;

import com.aimanage.entity.ComplianceExport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ComplianceExportRepository extends JpaRepository<ComplianceExport, Long> {
    
    List<ComplianceExport> findByTenantIdOrderByCreatedAtDesc(Long tenantId);
    
    List<ComplianceExport> findByTenantIdAndStatus(Long tenantId, String status);
    
    List<ComplianceExport> findByTenantIdAndExportType(Long tenantId, String exportType);
    
    @Query("SELECT e FROM ComplianceExport e WHERE e.tenantId = :tenantId AND e.status = 'COMPLETED' AND e.expiresAt < :now")
    List<ComplianceExport> findExpiredExports(@Param("tenantId") Long tenantId, @Param("now") LocalDateTime now);
    
    @Query("SELECT e FROM ComplianceExport e WHERE e.tenantId = :tenantId AND e.createdAt BETWEEN :from AND :to ORDER BY e.createdAt DESC")
    List<ComplianceExport> findByTenantIdAndDateRange(
            @Param("tenantId") Long tenantId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);
    
    @Query("SELECT e FROM ComplianceExport e WHERE e.requestedBy = :userId ORDER BY e.createdAt DESC")
    List<ComplianceExport> findByRequestedBy(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(e) FROM ComplianceExport e WHERE e.tenantId = :tenantId AND e.status = :status")
    Long countByTenantAndStatus(@Param("tenantId") Long tenantId, @Param("status") String status);
}
