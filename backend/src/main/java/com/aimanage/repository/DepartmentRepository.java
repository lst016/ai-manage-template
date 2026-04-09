package com.aimanage.repository;

import com.aimanage.entity.SysDepartment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DepartmentRepository extends JpaRepository<SysDepartment, Long> {
    List<SysDepartment> findByParentId(Long parentId);
    List<SysDepartment> findByStatus(Integer status);
    
    @Query("SELECT d FROM SysDepartment d WHERE d.parentId = 0 ORDER BY d.sortOrder")
    List<SysDepartment> findRootDepartments();
    
    @Query("SELECT MAX(d.id) FROM SysDepartment d")
    Long findMaxId();
}