package com.aimanage.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_role")
@Data
public class SysRole {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "role_code", length = 50, nullable = false)
    private String roleCode;
    
    @Column(name = "role_name", length = 50, nullable = false)
    private String roleName;
    
    @Column(name = "tenant_id")
    private Long tenantId;
    
    @Column(name = "role_type")
    private Integer roleType;
    
    @Column(name = "status")
    private Integer status;
    
    @Column(name = "role_sort")
    private Integer roleSort;
    
    @Column(name = "data_scope")
    private Integer dataScope;
    
    @Column(name = "dept_id")
    private Long deptId;
    
    @Column(name = "menu_ids", length = 500)
    private String menuIds;
    
    @Column(name = "description", length = 255)
    private String description;
    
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
