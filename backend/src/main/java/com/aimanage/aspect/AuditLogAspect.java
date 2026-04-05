package com.aimanage.aspect;

import com.aimanage.context.TenantContext;
import com.aimanage.entity.SysAuditLog;
import com.aimanage.repository.SysAuditLogRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.util.StringUtils;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.aspectj.lang.reflect.MethodSignature;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.lang.reflect.Method;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Map;

/**
 * 审计日志 AOP 切面
 * 自动记录所有 @Auditable 标注的方法和 Controller 请求
 */
@Aspect
@Component
public class AuditLogAspect {
    
    private static final Logger log = LoggerFactory.getLogger(AuditLogAspect.class);
    
    @Autowired
    private SysAuditLogRepository auditLogRepository;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    // 切点：所有 Controller 的 public 方法
    @Pointcut("execution(* com.aimanage.controller..*.*(..))")
    public void controllerPointcut() {}
    
    // 切点：@Auditable 注解标注的方法
    @Pointcut("@annotation(com.aimanage.aspect.Auditable)")
    public void auditablePointcut() {}
    
    @Around("controllerPointcut()")
    public Object aroundController(ProceedingJoinPoint joinPoint) throws Throwable {
        long startTime = System.currentTimeMillis();
        
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attributes == null) {
            return joinPoint.proceed();
        }
        
        HttpServletRequest request = attributes.getRequest();
        String requestUrl = request.getRequestURI();
        String method = request.getMethod();
        
        // 跳过审计的路径
        if (shouldSkip(requestUrl, method)) {
            return joinPoint.proceed();
        }
        
        SysAuditLog auditLog = new SysAuditLog();
        auditLog.setTenantId(TenantContext.getTenantId());
        auditLog.setUserId(TenantContext.getUserId());
        auditLog.setUsername(TenantContext.getUsername());
        auditLog.setRequestMethod(method);
        auditLog.setRequestUrl(requestUrl);
        auditLog.setIpAddress(getClientIp(request));
        auditLog.setUserAgent(truncate(request.getHeader("User-Agent"), 500));
        
        // 记录请求参数
        Map<String, String[]> paramMap = request.getParameterMap();
        if (!paramMap.isEmpty()) {
            try {
                auditLog.setRequestParams(objectMapper.writeValueAsString(paramMap));
            } catch (Exception e) {
                auditLog.setRequestParams(paramMap.toString());
            }
        }
        
        // 获取操作类型和模块
        OperationInfo info = parseOperationInfo(joinPoint);
        auditLog.setOperationType(info.operationType);
        auditLog.setOperationModule(info.module);
        auditLog.setOperationDesc(info.description);
        
        Object result = null;
        int status = 1;
        String errorMessage = null;
        
        try {
            result = joinPoint.proceed();
            status = 1;
            
            // 记录响应码
            if (result != null) {
                try {
                    String resultStr = objectMapper.writeValueAsString(result);
                    auditLog.setResponseBody(truncate(resultStr, 2000));
                } catch (Exception e) {
                    // ignore
                }
            }
        } catch (Throwable e) {
            status = 0;
            errorMessage = truncate(e.getMessage(), 500);
            auditLog.setErrorMessage(errorMessage);
            throw e;
        } finally {
            auditLog.setExecutionTime(System.currentTimeMillis() - startTime);
            auditLog.setStatus(status);
            auditLog.setCreateTime(LocalDateTime.now());
            
            try {
                auditLogRepository.save(auditLog);
            } catch (Exception e) {
                log.error("Failed to save audit log: {}", e.getMessage());
            }
        }
        
        return result;
    }
    
    private boolean shouldSkip(String url, String method) {
        // 跳过静态资源、健康检查、登录登出
        if (url.startsWith("/static") || url.startsWith("/favicon")) return true;
        if (url.contains("/health")) return true;
        if (url.contains("/menu") && "GET".equals(method)) return true; // 菜单获取不算操作
        if (url.contains("/login") || url.contains("/logout")) return true;
        if (url.contains("/ws/") || url.contains("/sse")) return true;
        // 跳过 GET 查询（可选，按需开启）
        // if ("GET".equals(method) && !url.contains("/audit")) return true;
        return false;
    }
    
    private OperationInfo parseOperationInfo(ProceedingJoinPoint joinPoint) {
        OperationInfo info = new OperationInfo();
        
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        
        // 从方法名推断操作类型
        String methodName = method.getName().toLowerCase();
        if (methodName.startsWith("create") || methodName.startsWith("add") || methodName.startsWith("insert")) {
            info.operationType = "INSERT";
        } else if (methodName.startsWith("update") || methodName.startsWith("edit") || methodName.startsWith("modify")) {
            info.operationType = "UPDATE";
        } else if (methodName.startsWith("delete") || methodName.startsWith("remove")) {
            info.operationType = "DELETE";
        } else if (methodName.startsWith("get") || methodName.startsWith("find") || methodName.startsWith("list") || methodName.startsWith("query") || methodName.startsWith("load")) {
            info.operationType = "QUERY";
        } else if (methodName.startsWith("export")) {
            info.operationType = "EXPORT";
        } else {
            info.operationType = "OTHER";
        }
        
        // 从类名推断模块
        String className = joinPoint.getTarget().getClass().getSimpleName();
        if (className.contains("User")) {
            info.module = "用户管理";
        } else if (className.contains("Role")) {
            info.module = "角色管理";
        } else if (className.contains("Tenant")) {
            info.module = "租户管理";
        } else if (className.contains("Permission")) {
            info.module = "权限管理";
        } else if (className.contains("Audit")) {
            info.module = "审计日志";
        } else if (className.contains("Dynamic")) {
            info.module = "动态表格";
        } else if (className.contains("Config")) {
            info.module = "配置管理";
        } else if (className.contains("AiChat") || className.contains("Ai")) {
            info.module = "AI对话";
        } else {
            info.module = "系统";
        }
        
        info.description = String.format("%s - %s.%s", 
            info.module, className, method.getName());
        
        return info;
    }
    
    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        // 多级代理取第一个IP
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }
    
    private String truncate(String str, int maxLen) {
        if (str == null) return null;
        return str.length() > maxLen ? str.substring(0, maxLen) : str;
    }
    
    private static class OperationInfo {
        String operationType = "OTHER";
        String module = "系统";
        String description = "";
    }
}
