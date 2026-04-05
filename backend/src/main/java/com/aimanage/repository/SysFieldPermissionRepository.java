package com.aimanage.repository;

import com.aimanage.entity.SysFieldPermission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SysFieldPermissionRepository extends JpaRepository<SysFieldPermission, Long>, JpaSpecificationExecutor<SysFieldPermission> {
    List<SysFieldPermission> findByTenantId(Long tenantId);
    List<SysFieldPermission> findByRoleId(Long roleId);
    List<SysFieldPermission> findByTenantIdAndRoleIdAndTableName(Long tenantId, Long roleId, String tableName);
}
