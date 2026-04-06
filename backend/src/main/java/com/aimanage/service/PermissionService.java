package com.aimanage.service;

import com.aimanage.dto.TablePermissionDTO;
import com.aimanage.entity.*;
import com.aimanage.repository.*;
import com.aimanage.security.CurrentUser;
import com.aimanage.security.DataScopeEnum;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class PermissionService {

    private static final Logger log = LoggerFactory.getLogger(PermissionService.class);

    // 权限等级：NONE=0, READ=1, READWRITE=2, DELETE=3, ADMIN=4
    private static final Map<String, Integer> PERMISSION_LEVELS = Map.of(
            "NONE", 0,
            "READ", 1,
            "WRITE", 2,
            "READWRITE", 2,
            "DELETE", 3,
            "ADMIN", 4
    );

    @Autowired
    private SysUserRoleRepository userRoleRepository;

    @Autowired
    private SysRoleRepository roleRepository;

    @Autowired
    private SysTablePermissionRepository tablePermissionRepository;

    @Autowired
    private SysFieldPermissionRepository fieldPermissionRepository;

    @Autowired
    private SysUserRepository userRepository;

    @Autowired
    private SysDeptRepository deptRepository;

    /**
     * 获取用户对指定表的权限
     * 1. 查 sys_user_role 获 roleIds
     * 2. 查 sys_table_permission(role_id IN roleIds, table_name=tableName)
     * 3. 合并所有角色权限（最宽松优先）
     * 4. 如果无记录，默认 READ 权限（无显式拒绝=允许）
     */
    public TablePermissionDTO getTablePermission(String tableName, Long userId) {
        TablePermissionDTO dto = new TablePermissionDTO();
        dto.setTableName(tableName);

        if (userId == null || userId == 0L) {
            // 系统用户，默认完全权限
            dto.setPermission("ADMIN");
            dto.setPermissionLevel(4);
            dto.setAllowQuery(1);
            dto.setAllowInsert(1);
            dto.setAllowUpdate(1);
            dto.setAllowDelete(1);
            dto.setAllowExport(1);
            return dto;
        }

        // 1. 查用户角色
        List<SysUserRole> userRoles = userRoleRepository.findByUserId(userId);
        if (userRoles.isEmpty()) {
            // 无角色，默认只读
            dto.setPermission("READ");
            dto.setPermissionLevel(1);
            dto.setAllowQuery(1);
            dto.setAllowInsert(0);
            dto.setAllowUpdate(0);
            dto.setAllowDelete(0);
            dto.setAllowExport(0);
            return dto;
        }

        List<Long> roleIds = userRoles.stream()
                .map(SysUserRole::getRoleId)
                .collect(Collectors.toList());

        // 2. 查表级权限
        List<SysTablePermission> tablePermissions = tablePermissionRepository.findAll().stream()
                .filter(tp -> roleIds.contains(tp.getRoleId()) && tableName.equals(tp.getTableName()))
                .collect(Collectors.toList());

        if (tablePermissions.isEmpty()) {
            // 无显式权限记录，默认只读
            dto.setPermission("READ");
            dto.setPermissionLevel(1);
            dto.setAllowQuery(1);
            dto.setAllowInsert(0);
            dto.setAllowUpdate(0);
            dto.setAllowDelete(0);
            dto.setAllowExport(0);
            return dto;
        }

        // 3. 合并权限（取最宽松）
        // permissionLevel: 1-只读，2-读写，3-完全控制
        int maxLevel = tablePermissions.stream()
                .mapToInt(tp -> tp.getPermissionLevel() != null ? tp.getPermissionLevel() : 1)
                .max()
                .orElse(1);

        int allowQuery = tablePermissions.stream()
                .mapToInt(tp -> tp.getAllowQuery() != null ? tp.getAllowQuery() : 1)
                .max()
                .orElse(1);

        int allowInsert = tablePermissions.stream()
                .mapToInt(tp -> tp.getAllowInsert() != null ? tp.getAllowInsert() : 0)
                .max()
                .orElse(0);

        int allowUpdate = tablePermissions.stream()
                .mapToInt(tp -> tp.getAllowUpdate() != null ? tp.getAllowUpdate() : 0)
                .max()
                .orElse(0);

        int allowDelete = tablePermissions.stream()
                .mapToInt(tp -> tp.getAllowDelete() != null ? tp.getAllowDelete() : 0)
                .max()
                .orElse(0);

        int allowExport = tablePermissions.stream()
                .mapToInt(tp -> tp.getAllowExport() != null ? tp.getAllowExport() : 0)
                .max()
                .orElse(0);

        dto.setPermissionLevel(maxLevel);
        dto.setAllowQuery(allowQuery);
        dto.setAllowInsert(allowInsert);
        dto.setAllowUpdate(allowUpdate);
        dto.setAllowDelete(allowDelete);
        dto.setAllowExport(allowExport);

        // 设置 permission 字符串
        if (maxLevel >= 4) {
            dto.setPermission("ADMIN");
        } else if (maxLevel >= 3) {
            dto.setPermission("DELETE");
        } else if (maxLevel >= 2) {
            dto.setPermission("READWRITE");
        } else {
            dto.setPermission("READ");
        }

        return dto;
    }

    /**
     * 检查用户是否有表权限
     * 1. 调用 getTablePermission
     * 2. 比较权限等级：NONE=0, READ=1, READWRITE=2, DELETE=3, ADMIN=4
     * 3. required 等级 ≤ 实际等级 → true
     */
    public boolean hasTablePermission(String tableName, Long userId, String required) {
        if (userId == null || userId == 0L) {
            return true; // 系统用户有所有权限
        }

        TablePermissionDTO dto = getTablePermission(tableName, userId);
        int requiredLevel = PERMISSION_LEVELS.getOrDefault(required.toUpperCase(), 1);

        // 将 permissionLevel (1-4) 转换为比较等级
        int actualLevel;
        if (dto.getPermissionLevel() != null) {
            actualLevel = dto.getPermissionLevel();
        } else {
            actualLevel = PERMISSION_LEVELS.getOrDefault(dto.getPermission(), 1);
        }

        return actualLevel >= requiredLevel;
    }

    /**
     * 检查用户是否有字段权限
     * 1. 查 sys_field_permission
     * 2. 字段无记录 → 返回 hasTablePermission
     * 3. 有记录 → 比较字段级权限
     */
    public boolean hasFieldPermission(String tableName, String fieldName, Long userId, String required) {
        if (userId == null || userId == 0L) {
            return true; // 系统用户有所有权限
        }

        // 1. 获取用户角色
        List<SysUserRole> userRoles = userRoleRepository.findByUserId(userId);
        if (userRoles.isEmpty()) {
            return hasTablePermission(tableName, userId, required);
        }

        List<Long> roleIds = userRoles.stream()
                .map(SysUserRole::getRoleId)
                .collect(Collectors.toList());

        // 2. 查字段级权限
        List<SysFieldPermission> fieldPermissions = fieldPermissionRepository.findAll().stream()
                .filter(fp -> roleIds.contains(fp.getRoleId())
                        && tableName.equals(fp.getTableName())
                        && fieldName.equals(fp.getFieldName()))
                .collect(Collectors.toList());

        if (fieldPermissions.isEmpty()) {
            // 无字段级记录，返回表级权限判断
            return hasTablePermission(tableName, userId, required);
        }

        // 3. 合并字段级权限
        boolean visible = fieldPermissions.stream()
                .anyMatch(fp -> fp.getVisible() != null && fp.getVisible() == 1);

        boolean editable = fieldPermissions.stream()
                .anyMatch(fp -> fp.getEditable() != null && fp.getEditable() == 1);

        String requiredUpper = required.toUpperCase();
        if ("READ".equals(requiredUpper) || "WRITE".equals(requiredUpper) || "READWRITE".equals(requiredUpper)) {
            return visible;
        } else if ("DELETE".equals(requiredUpper) || "ADMIN".equals(requiredUpper)) {
            return editable;
        }

        return visible;
    }

    /**
     * 获取用户数据范围
     * 1. 查 sys_user_role → roleIds
     * 2. 查 sys_role.data_scope，取最小范围
     * 3. 返回 DataScope enum
     */
    public DataScopeEnum getUserDataScope(Long userId) {
        if (userId == null || userId == 0L) {
            return DataScopeEnum.ALL; // 系统用户有全部数据范围
        }

        // 1. 获取用户角色
        List<SysUserRole> userRoles = userRoleRepository.findByUserId(userId);
        if (userRoles.isEmpty()) {
            return DataScopeEnum.SELF; // 无角色，只能看自己的数据
        }

        List<Long> roleIds = userRoles.stream()
                .map(SysUserRole::getRoleId)
                .collect(Collectors.toList());

        // 2. 查角色数据范围
        List<SysRole> roles = roleRepository.findAllById(roleIds);

        // 3. 取最小范围（数值越小越严格）
        Integer minScope = roles.stream()
                .map(SysRole::getDataScope)
                .filter(Objects::nonNull)
                .min(Integer::compare)
                .orElse(1);

        return DataScopeEnum.fromValue(minScope);
    }

    /**
     * 获取用户部门及所有子部门ID列表
     * 1. 查 sys_user.dept_id
     * 2. 递归查 sys_dept.parent_id，找出所有子部门ID（含自己）
     */
    public List<Long> getUserDeptAndChildIds(Long userId) {
        List<Long> result = new ArrayList<>();

        if (userId == null || userId == 0L) {
            return result; // 系统用户不需要部门限制
        }

        // 1. 获取用户部门ID
        Optional<SysUser> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty() || userOpt.get().getDeptId() == null) {
            return result; // 无部门信息
        }

        Long deptId = userOpt.get().getDeptId();
        result.add(deptId);

        // 2. 递归获取子部门
        collectChildDeptIds(deptId, result);

        return result;
    }

    private void collectChildDeptIds(Long parentId, List<Long> result) {
        List<SysDept> children = deptRepository.findByParentId(parentId);
        for (SysDept child : children) {
            result.add(child.getId());
            collectChildDeptIds(child.getId(), result);
        }
    }

    /**
     * 获取用户在某个字段上是否需要脱敏
     * @return true if masking is required, false otherwise
     */
    public boolean shouldMaskField(String tableName, String fieldName, Long userId) {
        if (userId == null || userId == 0L) {
            return false; // 系统用户不需要脱敏
        }

        // 1. 获取用户角色
        List<SysUserRole> userRoles = userRoleRepository.findByUserId(userId);
        if (userRoles.isEmpty()) {
            return true; // 无角色，默认脱敏敏感字段
        }

        List<Long> roleIds = userRoles.stream()
                .map(SysUserRole::getRoleId)
                .collect(Collectors.toList());

        // 2. 查字段级权限
        List<SysFieldPermission> fieldPermissions = fieldPermissionRepository.findAll().stream()
                .filter(fp -> roleIds.contains(fp.getRoleId())
                        && tableName.equals(fp.getTableName())
                        && fieldName.equals(fp.getFieldName()))
                .collect(Collectors.toList());

        if (fieldPermissions.isEmpty()) {
            // 无显式权限，检查是否为敏感字段
            return isSensitiveField(fieldName);
        }

        // 3. 如果用户有编辑权限，则不脱敏
        boolean hasWritePermission = fieldPermissions.stream()
                .anyMatch(fp -> fp.getEditable() != null && fp.getEditable() == 1);

        if (hasWritePermission) {
            return false;
        }

        // 4. 检查是否配置了脱敏类型
        boolean hasMasking = fieldPermissions.stream()
                .anyMatch(fp -> fp.getMaskingType() != null && !fp.getMaskingType().isEmpty());

        return hasMasking || isSensitiveField(fieldName);
    }

    private boolean isSensitiveField(String fieldName) {
        String lower = fieldName.toLowerCase();
        return lower.contains("phone") || lower.contains("mobile")
                || lower.contains("email") || lower.contains("idcard")
                || lower.contains("card") || lower.contains("password")
                || lower.contains("secret") || lower.contains("bank");
    }

    /**
     * 获取用户当前信息
     */
    public Long getCurrentUserId() {
        return CurrentUser.getUserId();
    }
}
