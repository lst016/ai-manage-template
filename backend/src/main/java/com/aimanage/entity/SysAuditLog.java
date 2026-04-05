package com.aimanage.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("sys_audit_log")
public class SysAuditLog {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long tenantId;
    private Long userId;
    private String username;
    
    private String operationType;    // LOGIN/LOGOUT/QUERY/INSERT/UPDATE/DELETE/EXPORT/OTHER
    private String operationModule;  // 操作模块
    private String operationDesc;    // 操作描述
    
    private String requestMethod;
    private String requestUrl;
    private String requestParams;    // JSON
    private String requestBody;      // JSON
    private String responseBody;     // 最大2000字符
    private String responseCode;
    
    private String ipAddress;
    private String ipLocation;
    private String userAgent;
    
    private Long executionTime;      // ms
    private String errorMessage;
    
    private Integer status;          // 0-失败，1-成功
    private LocalDateTime createTime;
}
