package com.aimanage.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_table_permission")
@Data
public class SysTablePermission {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "tenant_id")
    private Long tenantId;
    
    @Column(name = "role_id")
    private Long roleId;
    
    @Column(name = "table_name", length = 100, nullable = false)
    private String tableName;
    
    @Column(name = "table_comment", length = 255)
    private String tableComment;
    
    @Column(name = "permission_level")
    private Integer permissionLevel;
    
    @Column(name = "allow_query")
    private Integer allowQuery;
    
    @Column(name = "allow_insert")
    private Integer allowInsert;
    
    @Column(name = "allow_update")
    private Integer allowUpdate;
    
    @Column(name = "allow_delete")
    private Integer allowDelete;
    
    @Column(name = "allow_export")
    private Integer allowExport;
    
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
