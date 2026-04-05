package com.aimanage.interceptor;

import com.aimanage.context.TenantContext;
import com.aimanage.service.PermissionService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * 租户隔离拦截器
 * 从请求头/Token 中提取 tenantId 和 userId，设置到 TenantContext
 */
@Component
public class TenantInterceptor implements HandlerInterceptor {
    
    @Autowired
    private PermissionService permissionService;
    
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // 1. 从 Header 提取租户信息
        String tenantIdHeader = request.getHeader("X-Tenant-ID");
        String userIdHeader = request.getHeader("X-User-ID");
        String usernameHeader = request.getHeader("X-Username");
        String rolesHeader = request.getHeader("X-Roles");
        
        // 2. 解析并设置上下文
        if (tenantIdHeader != null && !tenantIdHeader.isEmpty()) {
            try {
                TenantContext.setTenantId(Long.parseLong(tenantIdHeader));
            } catch (NumberFormatException e) {
                TenantContext.setTenantId(null);
            }
        }
        
        if (userIdHeader != null && !userIdHeader.isEmpty()) {
            try {
                TenantContext.setUserId(Long.parseLong(userIdHeader));
            } catch (NumberFormatException e) {
                TenantContext.setUserId(null);
            }
        }
        
        if (usernameHeader != null) {
            TenantContext.setUsername(usernameHeader);
        }
        
        if (rolesHeader != null) {
            TenantContext.setRoleCodes(rolesHeader);
        }
        
        // 3. 如果没有 Header（本地开发/测试），默认设置为系统级
        if (TenantContext.getTenantId() == null) {
            TenantContext.setTenantId(0L); // 0 = 系统级
        }
        
        return true;
    }
    
    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {
        TenantContext.clear();
    }
}
