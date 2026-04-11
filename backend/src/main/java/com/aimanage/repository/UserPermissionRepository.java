package com.aimanage.repository;

import com.aimanage.entity.UserPermission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserPermissionRepository extends JpaRepository<UserPermission, Long> {
    
    /**
     * 根据用户ID和表名查询权限
     */
    List<UserPermission> findByUserIdAndTableName(Long userId, String tableName);
    
    /**
     * 根据用户ID查询所有权限
     */
    List<UserPermission> findByUserId(Long userId);
    
    /**
     * 根据用户ID、表名和字段名查询权限
     */
    Optional<UserPermission> findByUserIdAndTableNameAndFieldName(Long userId, String tableName, String fieldName);
    
    /**
     * 根据用户ID、表名查询表级权限（field_name为NULL）
     */
    List<UserPermission> findByUserIdAndTableNameAndFieldNameIsNull(Long userId, String tableName);
    
    /**
     * 根据用户ID删除所有权限
     */
    void deleteByUserId(Long userId);
}
