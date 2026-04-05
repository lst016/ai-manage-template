package com.aimanage.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_user_role")
@Data
public class SysUserRole {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(name = "role_id", nullable = false)
    private Long roleId;
    
    @Column(name = "tenant_id")
    private Long tenantId;
    
    @Column(name = "create_time")
    private LocalDateTime createTime;
    
    @Column(name = "create_by")
    private Long createBy;
}
