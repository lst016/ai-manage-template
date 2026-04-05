package com.aimanage.repository;

import com.aimanage.entity.SysPermission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SysPermissionRepository extends JpaRepository<SysPermission, Long>, JpaSpecificationExecutor<SysPermission> {
    Optional<SysPermission> findByPermissionCode(String permissionCode);
    List<SysPermission> findByParentId(Long parentId);
    List<SysPermission> findByPermissionType(Integer permissionType);
}
