package com.aimanage.repository;

import com.aimanage.entity.SysRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SysRoleRepository extends JpaRepository<SysRole, Long>, JpaSpecificationExecutor<SysRole> {
    Optional<SysRole> findByRoleCode(String roleCode);
    List<SysRole> findByTenantId(Long tenantId);
    List<SysRole> findByTenantIdIsNull(); // 系统级角色
}
