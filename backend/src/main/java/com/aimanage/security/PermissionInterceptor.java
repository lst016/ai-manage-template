package com.aimanage.security;

import com.aimanage.context.TenantContext;
import com.aimanage.entity.SysRole;
import com.aimanage.entity.SysUserRole;
import com.aimanage.repository.SysRoleRepository;
import com.aimanage.repository.SysUserRoleRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 权限拦截器
 * 从请求头解析用户信息，加载用户角色，存入 CurrentUser ThreadLocal
 */
@Component
public class PermissionInterceptor implements HandlerInterceptor {

    private static final Logger log = LoggerFactory.getLogger(PermissionInterceptor.class);

    @Autowired
    private SysUserRoleRepository userRoleRepository;

    @Autowired
    private SysRoleRepository roleRepository;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // 1. 从请求头获取 userId（暂时用 X-User-Id header）
        String userIdHeader = request.getHeader("X-User-Id");
        String deptIdHeader = request.getHeader("X-Dept-Id");
        String tenantIdHeader = request.getHeader("X-Tenant-ID");

        if (userIdHeader == null || userIdHeader.isEmpty()) {
            // 没有用户ID，使用系统默认
            CurrentUser.set(0L, null, List.of());
            if (tenantIdHeader != null) {
                try {
                    CurrentUser.setTenantId(Long.parseLong(tenantIdHeader));
                } catch (NumberFormatException ignored) {
                }
            }
            return true;
        }

        try {
            Long userId = Long.parseLong(userIdHeader);
            Long deptId = null;
            if (deptIdHeader != null && !deptIdHeader.isEmpty()) {
                try {
                    deptId = Long.parseLong(deptIdHeader);
                } catch (NumberFormatException ignored) {
                }
            }

            // 2. 加载用户角色
            List<SysUserRole> userRoles = userRoleRepository.findByUserId(userId);
            List<Long> roleIds = userRoles.stream()
                    .map(SysUserRole::getRoleId)
                    .collect(Collectors.toList());

            // 3. 如果没有显式 deptId，尝试从角色中获取第一个角色的 deptId
            if (deptId == null && !roleIds.isEmpty()) {
                List<SysRole> roles = roleRepository.findAllById(roleIds);
                for (SysRole role : roles) {
                    if (role.getDeptId() != null) {
                        deptId = role.getDeptId();
                        break;
                    }
                }
            }

            // 4. 设置租户ID
            Long tenantId = TenantContext.getTenantId();
            if (tenantId == null && tenantIdHeader != null) {
                try {
                    tenantId = Long.parseLong(tenantIdHeader);
                } catch (NumberFormatException ignored) {
                }
            }
            if (tenantId == null) {
                tenantId = 0L;
            }

            // 5. 存入 CurrentUser
            CurrentUser.set(userId, deptId, roleIds);
            CurrentUser.setTenantId(tenantId);

            log.debug("PermissionInterceptor: userId={}, deptId={}, roleIds={}", userId, deptId, roleIds);

        } catch (NumberFormatException e) {
            log.warn("Invalid userId header: {}", userIdHeader);
            CurrentUser.set(0L, null, List.of());
        }

        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {
        // 清理 ThreadLocal
        CurrentUser.clear();
    }
}
