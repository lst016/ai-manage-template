package com.aimanage.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TenantDTO {
    private Long id;
    private String tenantCode;
    private String tenantName;
    private Integer tenantType;
    private Integer status;
    private String logo;
    private String contactUser;
    private String contactPhone;
    private String contactEmail;
    private LocalDateTime expireTime;
    private Integer maxUsers;
    private Long dataQuota;
    private String settings;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
