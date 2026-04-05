package com.aimanage.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_tenant")
@Data
public class SysTenant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "tenant_code", length = 50, nullable = false, unique = true)
    private String tenantCode;
    
    @Column(name = "tenant_name", length = 100, nullable = false)
    private String tenantName;
    
    @Column(name = "tenant_type")
    private Integer tenantType;
    
    @Column(name = "status")
    private Integer status;
    
    @Column(name = "logo", length = 255)
    private String logo;
    
    @Column(name = "contact_user", length = 50)
    private String contactUser;
    
    @Column(name = "contact_phone", length = 20)
    private String contactPhone;
    
    @Column(name = "contact_email", length = 100)
    private String contactEmail;
    
    @Column(name = "expire_time")
    private LocalDateTime expireTime;
    
    @Column(name = "max_users")
    private Integer maxUsers;
    
    @Column(name = "data_quota")
    private Long dataQuota;
    
    @Column(name = "settings", columnDefinition = "JSON")
    private String settings;
    
    @Column(name = "create_time")
    private LocalDateTime createTime;
    
    @Column(name = "update_time")
    private LocalDateTime updateTime;
    
    @Column(name = "create_by")
    private Long createBy;
    
    @Column(name = "update_by")
    private Long updateBy;
    
    @Column(name = "deleted")
    private Integer deleted;
}
