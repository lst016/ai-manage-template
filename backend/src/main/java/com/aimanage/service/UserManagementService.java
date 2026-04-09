package com.aimanage.service;

import com.aimanage.dto.DeptTreeDTO;
import com.aimanage.dto.UserDetailDTO;
import com.aimanage.entity.SysDept;
import com.aimanage.entity.SysUser;
import com.aimanage.entity.SysUserRole;
import com.aimanage.repository.SysDeptRepository;
import com.aimanage.repository.SysUserRepository;
import com.aimanage.repository.SysUserRoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class UserManagementService {
    
    @Autowired
    private SysUserRepository sysUserRepository;
    
    @Autowired
    private SysDeptRepository sysDeptRepository;
    
    @Autowired
    private SysUserRoleRepository sysUserRoleRepository;
    
    /**
     * 分页查询用户
     */
    public Page<SysUser> listUsers(Pageable pageable, Long deptId, String keyword) {
        // 简化实现：实际应该使用 Specification 进行动态查询
        if (deptId != null && !deptId.equals(0L)) {
            return sysUserRepository.findAll(pageable);
        }
        return sysUserRepository.findAll(pageable);
    }
    
    /**
     * 获取用户详情（含部门、角色）
     */
    public UserDetailDTO getUser(Long userId) {
        Optional<SysUser> userOpt = sysUserRepository.findById(userId);
        if (!userOpt.isPresent()) {
            return null;
        }
        
        SysUser user = userOpt.get();
        UserDetailDTO dto = new UserDetailDTO();
        dto.setUserId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setDeptId(user.getDeptId());
        dto.setStatus(user.getStatus());
        
        // 获取部门名称
        if (user.getDeptId() != null) {
            Optional<SysDept> deptOpt = sysDeptRepository.findById(user.getDeptId());
            deptOpt.ifPresent(dept -> dto.setDeptName(dept.getDeptName()));
        }
        
        // 获取用户角色
        List<SysUserRole> userRoles = sysUserRoleRepository.findByUserId(userId);
        List<Long> roleIds = userRoles.stream()
            .map(SysUserRole::getRoleId)
            .collect(Collectors.toList());
        dto.setRoleIds(roleIds);
        
        return dto;
    }
    
    /**
     * 创建用户
     */
    public SysUser createUser(String username, String email, Long deptId, List<Long> roleIds, Long createdBy) {
        SysUser user = new SysUser();
        user.setUsername(username);
        user.setEmail(email);
        user.setDeptId(deptId);
        user.setStatus(1);
        user.setCreateBy(createdBy);
        user.setCreateTime(LocalDateTime.now());
        
        SysUser savedUser = sysUserRepository.save(user);
        
        // 保存用户角色
        if (roleIds != null) {
            for (Long roleId : roleIds) {
                SysUserRole userRole = new SysUserRole();
                userRole.setUserId(savedUser.getId());
                userRole.setRoleId(roleId);
                sysUserRoleRepository.save(userRole);
            }
        }
        
        return savedUser;
    }
    
    /**
     * 更新用户（不含密码）
     */
    public boolean updateUser(Long userId, Long deptId, List<Long> roleIds) {
        Optional<SysUser> userOpt = sysUserRepository.findById(userId);
        if (!userOpt.isPresent()) {
            return false;
        }
        
        SysUser user = userOpt.get();
        if (deptId != null) {
            user.setDeptId(deptId);
        }
        user.setUpdateTime(LocalDateTime.now());
        sysUserRepository.save(user);
        
        // 更新用户角色
        if (roleIds != null) {
            // 删除原有角色
            List<SysUserRole> existingRoles = sysUserRoleRepository.findByUserId(userId);
            for (SysUserRole ur : existingRoles) {
                sysUserRoleRepository.delete(ur);
            }
            // 添加新角色
            for (Long roleId : roleIds) {
                SysUserRole userRole = new SysUserRole();
                userRole.setUserId(userId);
                userRole.setRoleId(roleId);
                sysUserRoleRepository.save(userRole);
            }
        }
        
        return true;
    }
    
    /**
     * 删除用户
     */
    public boolean deleteUser(Long userId) {
        if (!sysUserRepository.existsById(userId)) {
            return false;
        }
        
        // 删除用户角色
        List<SysUserRole> userRoles = sysUserRoleRepository.findByUserId(userId);
        for (SysUserRole ur : userRoles) {
            sysUserRoleRepository.delete(ur);
        }
        
        // 删除用户
        sysUserRepository.deleteById(userId);
        return true;
    }
    
    /**
     * 获取部门树
     */
    public List<DeptTreeDTO> getDeptTree() {
        List<SysDept> allDepts = sysDeptRepository.findAll();
        
        // 构建树结构
        return buildDeptTree(0L, allDepts);
    }
    
    private List<DeptTreeDTO> buildDeptTree(Long parentId, List<SysDept> allDepts) {
        List<DeptTreeDTO> tree = new ArrayList<>();
        
        for (SysDept dept : allDepts) {
            Long deptParentId = dept.getParentId();
            if (deptParentId == null) {
                deptParentId = 0L;
            }
            
            if (deptParentId.equals(parentId)) {
                DeptTreeDTO dto = new DeptTreeDTO();
                dto.setId(dept.getId());
                dto.setParentId(dept.getParentId());
                dto.setDeptName(dept.getDeptName());
                dto.setDeptCode(dept.getDeptCode());
                dto.setSortOrder(dept.getDeptSort());
                dto.setLeaderUserId(dept.getLeaderUserId());
                dto.setStatus(dept.getStatus());
                
                // 递归构建子部门
                List<DeptTreeDTO> children = buildDeptTree(dept.getId(), allDepts);
                if (!children.isEmpty()) {
                    dto.setChildren(children);
                }
                
                tree.add(dto);
            }
        }
        
        return tree;
    }
}