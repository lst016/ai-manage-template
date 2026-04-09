package com.aimanage.repository;

import com.aimanage.entity.SsoProvider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SsoProviderRepository extends JpaRepository<SsoProvider, Long> {
    
    List<SsoProvider> findByTenantId(Long tenantId);
    
    List<SsoProvider> findByTenantIdAndIsEnabled(Long tenantId, Boolean isEnabled);
    
    Optional<SsoProvider> findByTenantIdAndProviderTypeAndProviderName(
            Long tenantId, String providerType, String providerName);
    
    Optional<SsoProvider> findByTenantIdAndIsDefault(Long tenantId, Boolean isDefault);
    
    Optional<SsoProvider> findFirstByTenantIdAndIsEnabledTrue(Long tenantId);
}
