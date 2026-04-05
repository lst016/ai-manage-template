package com.aimanage.repository;

import com.aimanage.entity.SysUserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SysUserRoleRepository extends JpaRepository<SysUserRole, Long>, JpaSpecificationExecutor<SysUserRole> {
    List<SysUserRole> findByUserId(Long userId);
    List<SysUserRole> findByRoleId(Long roleId);
    List<SysUserRole> findByTenantId(Long tenantId);
}
