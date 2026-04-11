package com.aimanage.repository;

import com.aimanage.entity.RolePermission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RolePermissionRepository extends JpaRepository<RolePermission, Long> {
    
    /**
     * 根据角色ID和表名查询权限
     */
    List<RolePermission> findByRoleIdAndTableName(Long roleId, String tableName);
    
    /**
     * 根据角色ID查询所有权限
     */
    List<RolePermission> findByRoleId(Long roleId);
    
    /**
     * 根据角色ID和表名查询表级权限（field_name为NULL）
     */
    List<RolePermission> findByRoleIdAndTableNameAndFieldNameIsNull(Long roleId, String tableName);
    
    /**
     * 根据角色ID查询所有角色ID列表的权限
     */
    List<RolePermission> findByRoleIdIn(List<Long> roleIds);
    
    /**
     * 根据角色ID列表和表名查询权限
     */
    List<RolePermission> findByRoleIdInAndTableName(List<Long> roleIds, String tableName);
    
    /**
     * 根据角色ID和表名删除所有权限
     */
    void deleteByRoleIdAndTableName(Long roleId, String tableName);
}
