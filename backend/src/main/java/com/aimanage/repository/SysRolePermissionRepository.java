package com.aimanage.repository;

import com.aimanage.entity.SysRolePermission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SysRolePermissionRepository extends JpaRepository<SysRolePermission, Long>, JpaSpecificationExecutor<SysRolePermission> {
    List<SysRolePermission> findByRoleId(Long roleId);
    List<SysRolePermission> findByPermissionId(Long permissionId);
}
