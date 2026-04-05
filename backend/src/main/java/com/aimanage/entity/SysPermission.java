package com.aimanage.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_permission")
@Data
public class SysPermission {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "permission_code", length = 100, nullable = false, unique = true)
    private String permissionCode;
    
    @Column(name = "permission_name", length = 50, nullable = false)
    private String permissionName;
    
    @Column(name = "parent_id")
    private Long parentId;
    
    @Column(name = "permission_type")
    private Integer permissionType;
    
    @Column(name = "path", length = 255)
    private String path;
    
    @Column(name = "component", length = 255)
    private String component;
    
    @Column(name = "icon", length = 50)
    private String icon;
    
    @Column(name = "menu_sort")
    private Integer menuSort;
    
    @Column(name = "is_visible")
    private Integer isVisible;
    
    @Column(name = "is_cache")
    private Integer isCache;
    
    @Column(name = "status")
    private Integer status;
    
    @Column(name = "remark", length = 255)
    private String remark;
    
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
