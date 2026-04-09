package com.aimanage.service;

import com.aimanage.entity.SysDepartment;
import com.aimanage.repository.DepartmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DepartmentService {
    
    @Autowired
    private DepartmentRepository departmentRepository;
    
    public SysDepartment createDepartment(SysDepartment department) {
        department.setCreatedAt(LocalDateTime.now());
        department.setUpdatedAt(LocalDateTime.now());
        return departmentRepository.save(department);
    }
    
    public SysDepartment updateDepartment(Long id, SysDepartment department) {
        SysDepartment existing = departmentRepository.findById(id).orElse(null);
        if (existing != null) {
            existing.setDeptName(department.getDeptName());
            existing.setDeptCode(department.getDeptCode());
            existing.setParentId(department.getParentId());
            existing.setSortOrder(department.getSortOrder());
            existing.setLeaderUserId(department.getLeaderUserId());
            existing.setStatus(department.getStatus());
            existing.setUpdatedAt(LocalDateTime.now());
            return departmentRepository.save(existing);
        }
        return null;
    }
    
    public boolean deleteDepartment(Long id) {
        if (departmentRepository.existsById(id)) {
            // 检查是否有子部门
            List<SysDepartment> children = departmentRepository.findByParentId(id);
            if (!children.isEmpty()) {
                return false; // 有子部门不能删除
            }
            departmentRepository.deleteById(id);
            return true;
        }
        return false;
    }
    
    public SysDepartment getDepartment(Long id) {
        return departmentRepository.findById(id).orElse(null);
    }
    
    public List<SysDepartment> listDepartments() {
        return departmentRepository.findAll();
    }
    
    public List<SysDepartment> listByStatus(Integer status) {
        return departmentRepository.findByStatus(status);
    }
    
    public List<SysDepartment> getChildren(Long parentId) {
        return departmentRepository.findByParentId(parentId);
    }
    
    public List<SysDepartment> getRootDepartments() {
        return departmentRepository.findRootDepartments();
    }
    
    public List<SysDepartment> getTree() {
        List<SysDepartment> allDepts = departmentRepository.findAll();
        List<SysDepartment> roots = allDepts.stream()
                .filter(d -> d.getParentId() == null || d.getParentId() == 0L)
                .collect(Collectors.toList());
        
        for (SysDepartment root : roots) {
            buildTree(root, allDepts);
        }
        return roots;
    }
    
    private void buildTree(SysDepartment parent, List<SysDepartment> allDepts) {
        List<SysDepartment> children = allDepts.stream()
                .filter(d -> parent.getId().equals(d.getParentId()))
                .collect(Collectors.toList());
        // 简单实现，不存储children
    }
}