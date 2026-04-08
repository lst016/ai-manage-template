package com.aimanage.controller;

import com.aimanage.context.TenantContext;
import com.aimanage.dto.AuditLogDTO;
import com.aimanage.entity.SysAuditLog;
import com.aimanage.service.AuditLogService;
import com.aimanage.controller.Result;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;

import java.io.PrintWriter;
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

    @GetMapping("/log/export")
    public void exportLogs(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(required = false, defaultValue = "csv") String format,
            HttpServletResponse response) throws Exception {

        AuditLogDTO query = new AuditLogDTO();
        query.setTenantId(tenantId);
        query.setStartDate(startDate != null ? LocalDateTime.parse(startDate + "T00:00:00") : null);
        query.setEndDate(endDate != null ? LocalDateTime.parse(endDate + "T23:59:59") : null);

        PageRequest pageRequest = PageRequest.of(0, 10000);
        Page<SysAuditLog> page = auditLogService.listAuditLogs(query, pageRequest);

        if ("csv".equalsIgnoreCase(format)) {
            response.setContentType("text/csv");
            response.setHeader("Content-Disposition", "attachment; filename=audit_log.csv");
            PrintWriter writer = response.getWriter();
            writer.println("ID,租户ID,用户ID,操作类型,表名,记录ID,IP地址,操作时间,耗时ms");
            for (SysAuditLog log : page.getContent()) {
                writer.println(String.format("%d,%d,%d,%s,%s,%s,%s,%s,%d",
                    log.getId(),
                    log.getTenantId() != null ? log.getTenantId() : 0,
                    log.getUserId() != null ? log.getUserId() : 0,
                    escapeCsv(log.getOperationType()),
                    "",
                    "",
                    escapeCsv(log.getIpAddress()),
                    log.getCreateTime(),
                    log.getExecutionTime() != null ? log.getExecutionTime() : 0
                ));
            }
        } else {
            response.setContentType("application/json");
            response.setHeader("Content-Disposition", "attachment; filename=audit_log.json");
            ObjectMapper mapper = new ObjectMapper();
            mapper.writeValue(response.getOutputStream(), page.getContent());
        }
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
