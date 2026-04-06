package com.aimanage.repository;

import com.aimanage.entity.SysUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SysUserRepository extends JpaRepository<SysUser, Long>, JpaSpecificationExecutor<SysUser> {

    Optional<SysUser> findByUsername(String username);

    List<SysUser> findByTenantId(Long tenantId);

    List<SysUser> findByDeptId(Long deptId);

    List<SysUser> findByTenantIdAndStatus(Long tenantId, Integer status);
}
