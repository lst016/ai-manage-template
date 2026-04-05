package com.aimanage.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_field_permission")
@Data
public class SysFieldPermission {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "tenant_id")
    private Long tenantId;
    
    @Column(name = "role_id")
    private Long roleId;
    
    @Column(name = "table_name", length = 100, nullable = false)
    private String tableName;
    
    @Column(name = "field_name", length = 100, nullable = false)
    private String fieldName;
    
    @Column(name = "field_comment", length = 255)
    private String fieldComment;
    
    @Column(name = "visible")
    private Integer visible;
    
    @Column(name = "editable")
    private Integer editable;
    
    @Column(name = "required")
    private Integer required;
    
    @Column(name = "masking_type", length = 20)
    private String maskingType;
    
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
