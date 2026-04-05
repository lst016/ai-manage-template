package com.aimanage.repository;

import com.aimanage.entity.SysTenant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface SysTenantRepository extends JpaRepository<SysTenant, Long>, JpaSpecificationExecutor<SysTenant> {
    
    Optional<SysTenant> findByTenantCode(String tenantCode);
    
    boolean existsByTenantCode(String tenantCode);
}
