package com.aimanage.security;

import org.springframework.stereotype.Component;

import java.util.List;

/**
 * 当前用户上下文持有器
 * 使用 ThreadLocal 存储当前请求的用户信息
 */
@Component
public class CurrentUser {

    private static final ThreadLocal<Long> currentUserId = new ThreadLocal<>();
    private static final ThreadLocal<Long> currentDeptId = new ThreadLocal<>();
    private static final ThreadLocal<List<Long>> currentRoleIds = new ThreadLocal<>();
    private static final ThreadLocal<Long> currentTenantId = new ThreadLocal<>();

    public static void set(Long userId, Long deptId, List<Long> roleIds) {
        currentUserId.set(userId);
        currentDeptId.set(deptId);
        currentRoleIds.set(roleIds);
    }

    public static void setTenantId(Long tenantId) {
        currentTenantId.set(tenantId);
    }

    public static Long getUserId() {
        return currentUserId.get();
    }

    public static Long getDeptId() {
        return currentDeptId.get();
    }

    public static List<Long> getRoleIds() {
        return currentRoleIds.get();
    }

    public static Long getTenantId() {
        return currentTenantId.get();
    }

    public static void clear() {
        currentUserId.remove();
        currentDeptId.remove();
        currentRoleIds.remove();
        currentTenantId.remove();
    }

    public static boolean hasRole(Long roleId) {
        List<Long> roles = currentRoleIds.get();
        return roles != null && roles.contains(roleId);
    }

    public static boolean hasAnyRole(List<Long> roleIds) {
        List<Long> roles = currentRoleIds.get();
        if (roles == null || roleIds == null) {
            return false;
        }
        return roles.stream().anyMatch(roleIds::contains);
    }
}
