package com.aimanage.context;

/**
 * 租户上下文持有器
 * 使用 ThreadLocal 存储当前请求的租户信息
 */
public class TenantContext {
    
    private static final ThreadLocal<Long> TENANT_ID = new ThreadLocal<>();
    private static final ThreadLocal<Long> USER_ID = new ThreadLocal<>();
    private static final ThreadLocal<String> USERNAME = new ThreadLocal<>();
    private static final ThreadLocal<String> ROLE_CODES = new ThreadLocal<>();
    
    public static void setTenantId(Long tenantId) {
        TENANT_ID.set(tenantId);
    }
    
    public static Long getTenantId() {
        return TENANT_ID.get();
    }
    
    public static void setUserId(Long userId) {
        USER_ID.set(userId);
    }
    
    public static Long getUserId() {
        return USER_ID.get();
    }
    
    public static void setUsername(String username) {
        USERNAME.set(username);
    }
    
    public static String getUsername() {
        return USERNAME.get();
    }
    
    public static void setRoleCodes(String roleCodes) {
        ROLE_CODES.set(roleCodes);
    }
    
    public static String getRoleCodes() {
        return ROLE_CODES.get();
    }
    
    public static void clear() {
        TENANT_ID.remove();
        USER_ID.remove();
        USERNAME.remove();
        ROLE_CODES.remove();
    }
    
    public static boolean isSuperAdmin() {
        String roles = getRoleCodes();
        return roles != null && roles.contains("SUPER_ADMIN");
    }
}
