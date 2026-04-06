package com.aimanage.controller;

import com.aimanage.context.TenantContext;
import com.aimanage.dto.AuditLogDTO;
import com.aimanage.entity.SysAuditLog;
import com.aimanage.service.AuditLogService;
import com.aimanage.controller.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/audit")
public class AuditLogController {
    
    @Autowired
    private AuditLogService auditLogService;
    
    @PostMapping("/log/list")
    public Result<Map<String, Object>> list(@RequestBody AuditLogDTO query) {
        // 非超级管理员只能看自己租户的日志
        if (!TenantContext.isSuperAdmin() && query.getTenantId() == null) {
            query.setTenantId(TenantContext.getTenantId());
        }
        
        Page<SysAuditLog> page = auditLogService.listAuditLogs(query);
        
        Map<String, Object> result = new HashMap<>();
        result.put("list", page.getContent());
        result.put("total", page.getTotalElements());
        result.put("page", page.getNumber());
        result.put("pageSize", page.getSize());
        
        return Result.success(result);
    }
    
    @GetMapping("/log/{id}")
    public Result<SysAuditLog> get(@PathVariable Long id) {
        SysAuditLog log = auditLogService.getById(id);
        if (log == null) {
            return Result.error("记录不存在");
        }
        return Result.success(log);
    }
    
    @GetMapping("/stats")
    public Result<List<AuditLogService.AuditTypeStat>> stats(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return Result.success(auditLogService.getTypeStats(tenantId));
    }
}
