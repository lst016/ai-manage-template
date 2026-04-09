package com.aimanage.repository;

import com.aimanage.entity.TenantConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TenantConfigRepository extends JpaRepository<TenantConfig, Long> {
    
    List<TenantConfig> findByTenantId(Long tenantId);
    
    List<TenantConfig> findByTenantIdAndCategory(Long tenantId, String category);
    
    Optional<TenantConfig> findByTenantIdAndConfigKey(Long tenantId, String configKey);
    
    @Query("SELECT c FROM TenantConfig c WHERE c.tenantId = :tenantId AND c.isSystem = false")
    List<TenantConfig> findTenantConfigs(@Param("tenantId") Long tenantId);
    
    @Query("SELECT c FROM TenantConfig c WHERE c.isSystem = true")
    List<TenantConfig> findSystemConfigs();
    
    void deleteByTenantIdAndConfigKey(Long tenantId, String configKey);
}
