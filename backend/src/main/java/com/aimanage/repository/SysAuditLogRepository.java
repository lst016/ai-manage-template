package com.aimanage.repository;

import com.aimanage.entity.SysAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SysAuditLogRepository extends JpaRepository<SysAuditLog, Long>, JpaSpecificationExecutor<SysAuditLog> {
    
    List<SysAuditLog> findByTenantIdOrderByCreateTimeDesc(Long tenantId);
    
    List<SysAuditLog> findByUserIdOrderByCreateTimeDesc(Long userId);
    
    List<SysAuditLog> findByCreateTimeBetweenOrderByCreateTimeDesc(
        LocalDateTime start, LocalDateTime end);
    
    List<SysAuditLog> findByOperationTypeOrderByCreateTimeDesc(String operationType);
    
    List<SysAuditLog> findByCreateTimeBeforeOrderByCreateTimeDesc(LocalDateTime date);
    
    List<SysAuditLog> findByCreateTimeAfterOrderByCreateTimeDesc(LocalDateTime date);
    
    Optional<SysAuditLog> findFirstByOrderByCreateTimeAsc();
    
    long countByTenantIdAndStatus(Long tenantId, Integer status);
    
    long countByStatus(Integer status);
}
