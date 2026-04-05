package com.aimanage.repository;

import com.aimanage.entity.SysTablePermission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SysTablePermissionRepository extends JpaRepository<SysTablePermission, Long>, JpaSpecificationExecutor<SysTablePermission> {
    List<SysTablePermission> findByTenantId(Long tenantId);
    List<SysTablePermission> findByRoleId(Long roleId);
    Optional<SysTablePermission> findByTenantIdAndRoleIdAndTableName(Long tenantId, Long roleId, String tableName);
}
