package com.aimanage.service;

import com.aimanage.dto.TablePermissionDTO;
import com.aimanage.entity.RolePermission;
import com.aimanage.entity.SysUserRole;
import com.aimanage.entity.UserPermission;
import com.aimanage.repository.RolePermissionRepository;
import com.aimanage.repository.SysUserRoleRepository;
import com.aimanage.repository.UserPermissionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * 动态权限服务 - V2.1 权限隔离
 * 支持表级和字段级权限配置
 */
@Service
public class DynamicPermissionService {
    
    private static final Logger log = LoggerFactory.getLogger(DynamicPermissionService.class);
    
    // 权限类型常量
    private static final String PERMISSION_READ = "read";
    private static final String PERMISSION_WRITE = "write";
    private static final String PERMISSION_ADMIN = "admin";
    
    // 权限等级：NONE=0, READ=1, WRITE=2, ADMIN=4
    private static final Map<String, Integer> PERMISSION_LEVELS = Map.of(
            PERMISSION_READ, 1,
            PERMISSION_WRITE, 2,
            PERMISSION_ADMIN, 4
    );
    
    @Autowired
    private UserPermissionRepository userPermissionRepository;
    
    @Autowired
    private RolePermissionRepository rolePermissionRepository;
    
    @Autowired
    private SysUserRoleRepository userRoleRepository;
    
    /**
     * 获取用户对指定表的权限配置
     * 
     * 1. 查 sys_user_permission 获用户直接权限
     * 2. 查 sys_user_role 获 roleIds
     * 3. 查 sys_role_permission_v2 获角色权限
     * 4. 合并所有权限（用户直接权限 > 角色权限，最宽松优先）
     * 5. 如果无记录，默认 READ 权限
     * 
     * @param tableName 表名
     * @param userId 用户ID
     * @return 权限配置DTO
     */
    public TablePermissionDTO getTablePermission(String tableName, Long userId) {
        TablePermissionDTO dto = new TablePermissionDTO();
        dto.setTableName(tableName);
        
        // 系统用户，默认完全权限
        if (userId == null || userId == 0L) {
            dto.setPermission(PERMISSION_ADMIN);
            dto.setPermissionLevel(4);
            return dto;
        }
        
        // 1. 查用户直接权限
        List<UserPermission> userPermissions = userPermissionRepository.findByUserIdAndTableName(userId, tableName);
        
        // 2. 查用户角色
        List<SysUserRole> userRoles = userRoleRepository.findByUserId(userId);
        List<Long> roleIds = userRoles.stream()
                .map(SysUserRole::getRoleId)
                .collect(Collectors.toList());
        
        // 3. 查角色权限
        List<RolePermission> rolePermissions = new ArrayList<>();
        if (!roleIds.isEmpty()) {
            rolePermissions = rolePermissionRepository.findByRoleIdInAndTableName(roleIds, tableName);
        }
        
        // 合并所有权限
        Map<String, FieldPermissionInfo> fieldPermissions = new HashMap<>();
        
        // 处理用户直接权限
        for (UserPermission up : userPermissions) {
            String fieldKey = up.getFieldName() != null ? up.getFieldName() : "__table__";
            FieldPermissionInfo info = fieldPermissions.computeIfAbsent(fieldKey, k -> new FieldPermissionInfo());
            applyPermission(info, up.getPermissionType());
        }
        
        // 处理角色权限
        for (RolePermission rp : rolePermissions) {
            String fieldKey = rp.getFieldName() != null ? rp.getFieldName() : "__table__";
            FieldPermissionInfo info = fieldPermissions.computeIfAbsent(fieldKey, k -> new FieldPermissionInfo());
            applyPermission(info, rp.getPermissionType());
        }
        
        // 如果没有任何权限配置，默认只读
        if (fieldPermissions.isEmpty()) {
            dto.setPermission(PERMISSION_READ);
            dto.setPermissionLevel(1);
            return dto;
        }
        
        // 获取表级权限
        FieldPermissionInfo tablePermission = fieldPermissions.get("__table__");
        if (tablePermission == null) {
            // 如果没有表级配置，根据字段权限推断
            tablePermission = new FieldPermissionInfo();
            for (FieldPermissionInfo info : fieldPermissions.values()) {
                if (info.hasRead) tablePermission.hasRead = true;
                if (info.hasWrite) tablePermission.hasWrite = true;
                if (info.hasAdmin) tablePermission.hasAdmin = true;
            }
        }
        
        // 设置表级权限
        if (tablePermission.hasAdmin) {
            dto.setPermission(PERMISSION_ADMIN);
            dto.setPermissionLevel(4);
        } else if (tablePermission.hasWrite) {
            dto.setPermission(PERMISSION_WRITE);
            dto.setPermissionLevel(2);
        } else if (tablePermission.hasRead) {
            dto.setPermission(PERMISSION_READ);
            dto.setPermissionLevel(1);
        } else {
            dto.setPermission(PERMISSION_READ);
            dto.setPermissionLevel(1);
        }
        
        // 构建字段级权限
        Map<String, TablePermissionDTO.FieldPermission> fields = new HashMap<>();
        for (Map.Entry<String, FieldPermissionInfo> entry : fieldPermissions.entrySet()) {
            String fieldKey = entry.getKey();
            if ("__table__".equals(fieldKey)) continue;
            
            FieldPermissionInfo info = entry.getValue();
            TablePermissionDTO.FieldPermission fp = new TablePermissionDTO.FieldPermission();
            fp.setVisible(info.hasRead || info.hasWrite || info.hasAdmin);
            fp.setEditable(info.hasWrite || info.hasAdmin);
            fields.put(fieldKey, fp);
        }
        dto.setFields(fields);
        
        return dto;
    }
    
    /**
     * 检查用户是否有表级权限
     * 
     * @param tableName 表名
     * @param userId 用户ID
     * @param required 所需权限 (read/write/admin)
     * @return true if has permission
     */
    public boolean hasTablePermission(String tableName, Long userId, String required) {
        if (userId == null || userId == 0L) {
            return true;
        }
        
        TablePermissionDTO dto = getTablePermission(tableName, userId);
        int requiredLevel = PERMISSION_LEVELS.getOrDefault(required.toLowerCase(), 1);
        int actualLevel = dto.getPermissionLevel() != null ? dto.getPermissionLevel() : 1;
        
        return actualLevel >= requiredLevel;
    }
    
    /**
     * 检查用户是否有字段级权限
     * 
     * @param tableName 表名
     * @param fieldName 字段名
     * @param userId 用户ID
     * @param required 所需权限 (read/write/admin)
     * @return true if has permission
     */
    public boolean hasFieldPermission(String tableName, String fieldName, Long userId, String required) {
        if (userId == null || userId == 0L) {
            return true;
        }
        
        // 1. 获取用户角色
        List<SysUserRole> userRoles = userRoleRepository.findByUserId(userId);
        List<Long> roleIds = userRoles.stream()
                .map(SysUserRole::getRoleId)
                .collect(Collectors.toList());
        
        // 2. 查用户直接字段权限
        Optional<UserPermission> userFieldPerm = userPermissionRepository
                .findByUserIdAndTableNameAndFieldName(userId, tableName, fieldName);
        
        // 3. 查角色字段权限
        List<RolePermission> roleFieldPerms = new ArrayList<>();
        if (!roleIds.isEmpty()) {
            List<RolePermission> allRolePerms = rolePermissionRepository.findByRoleIdInAndTableName(roleIds, tableName);
            roleFieldPerms = allRolePerms.stream()
                    .filter(rp -> fieldName.equals(rp.getFieldName()))
                    .collect(Collectors.toList());
        }
        
        // 4. 合并权限检查
        boolean hasRead = false;
        boolean hasWrite = false;
        boolean hasAdmin = false;
        
        // 用户直接权限
        if (userFieldPerm.isPresent()) {
            String permType = userFieldPerm.get().getPermissionType().toLowerCase();
            hasRead = hasRead || PERMISSION_READ.equals(permType) || PERMISSION_WRITE.equals(permType) || PERMISSION_ADMIN.equals(permType);
            hasWrite = hasWrite || PERMISSION_WRITE.equals(permType) || PERMISSION_ADMIN.equals(permType);
            hasAdmin = hasAdmin || PERMISSION_ADMIN.equals(permType);
        }
        
        // 角色权限
        for (RolePermission rp : roleFieldPerms) {
            String permType = rp.getPermissionType().toLowerCase();
            hasRead = hasRead || PERMISSION_READ.equals(permType) || PERMISSION_WRITE.equals(permType) || PERMISSION_ADMIN.equals(permType);
            hasWrite = hasWrite || PERMISSION_WRITE.equals(permType) || PERMISSION_ADMIN.equals(permType);
            hasAdmin = hasAdmin || PERMISSION_ADMIN.equals(permType);
        }
        
        // 如果没有任何字段级配置，检查表级权限
        if (!hasRead && !hasWrite && !hasAdmin) {
            return hasTablePermission(tableName, userId, required);
        }
        
        // 检查所需权限
        int requiredLevel = PERMISSION_LEVELS.getOrDefault(required.toLowerCase(), 1);
        if (requiredLevel == 1) return hasRead || hasWrite || hasAdmin;  // read
        if (requiredLevel == 2) return hasWrite || hasAdmin;              // write
        return hasAdmin;                                                    // admin
    }
    
    /**
     * 过滤字段列表，只返回用户有权限的字段
     * 
     * @param tableName 表名
     * @param fieldNames 字段名列表
     * @param userId 用户ID
     * @param needWrite 是否需要写权限
     * @return 有权限的字段列表
     */
    public List<String> filterVisibleFields(String tableName, List<String> fieldNames, Long userId, boolean needWrite) {
        if (fieldNames == null || fieldNames.isEmpty()) {
            return fieldNames;
        }
        
        String required = needWrite ? PERMISSION_WRITE : PERMISSION_READ;
        return fieldNames.stream()
                .filter(field -> hasFieldPermission(tableName, field, userId, required))
                .collect(Collectors.toList());
    }
    
    /**
     * 应用权限到权限信息对象
     */
    private void applyPermission(FieldPermissionInfo info, String permissionType) {
        if (permissionType == null) return;
        String perm = permissionType.toLowerCase();
        if (PERMISSION_READ.equals(perm) || PERMISSION_WRITE.equals(perm) || PERMISSION_ADMIN.equals(perm)) {
            info.hasRead = true;
        }
        if (PERMISSION_WRITE.equals(perm) || PERMISSION_ADMIN.equals(perm)) {
            info.hasWrite = true;
        }
        if (PERMISSION_ADMIN.equals(perm)) {
            info.hasAdmin = true;
        }
    }
    
    /**
     * 内部类：字段权限信息
     */
    private static class FieldPermissionInfo {
        boolean hasRead = false;
        boolean hasWrite = false;
        boolean hasAdmin = false;
    }
}
