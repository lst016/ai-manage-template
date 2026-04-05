package com.aimanage.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class AuditLogDTO {
    private Long id;
    private Long tenantId;
    private Long userId;
    private String username;
    private String operationType;
    private String operationModule;
    private String operationDesc;
    private String requestMethod;
    private String requestUrl;
    private String responseCode;
    private String ipAddress;
    private String ipLocation;
    private Long executionTime;
    private String errorMessage;
    private Integer status;
    private LocalDateTime createTime;
    
    // 用于查询条件
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private List<String> operationTypes;
    private String keyword;
}
