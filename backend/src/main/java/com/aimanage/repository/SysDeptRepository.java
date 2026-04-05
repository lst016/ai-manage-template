package com.aimanage.repository;

import com.aimanage.entity.SysDept;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SysDeptRepository extends JpaRepository<SysDept, Long>, JpaSpecificationExecutor<SysDept> {
    Optional<SysDept> findByDeptCode(String deptCode);
    List<SysDept> findByTenantId(Long tenantId);
    List<SysDept> findByParentId(Long parentId);
}
