package com.aimanage.repository;

import com.aimanage.entity.ExportTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ExportTemplateRepository extends JpaRepository<ExportTemplate, Long> {
    
    List<ExportTemplate> findByTenantId(Long tenantId);
    
    List<ExportTemplate> findByTenantIdAndIsActive(Long tenantId, Boolean isActive);
    
    List<ExportTemplate> findByTenantIdAndTemplateType(Long tenantId, String templateType);
    
    Optional<ExportTemplate> findByTenantIdAndTemplateName(Long tenantId, String templateName);
    
    @Query("SELECT t FROM ExportTemplate t WHERE t.isShared = true OR t.tenantId = :tenantId")
    List<ExportTemplate> findAvailableForTenant(@Param("tenantId") Long tenantId);
    
    @Query("SELECT t FROM ExportTemplate t WHERE t.isSystem = true")
    List<ExportTemplate> findSystemTemplates();
    
    @Query("SELECT t FROM ExportTemplate t WHERE t.isShared = true AND t.isActive = true")
    List<ExportTemplate> findActiveSharedTemplates();
}
