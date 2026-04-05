package com.aimanage.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_dept")
@Data
public class SysDept {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "tenant_id")
    private Long tenantId;
    
    @Column(name = "parent_id")
    private Long parentId;
    
    @Column(name = "dept_name", length = 50, nullable = false)
    private String deptName;
    
    @Column(name = "dept_code", length = 50)
    private String deptCode;
    
    @Column(name = "leader_user_id")
    private Long leaderUserId;
    
    @Column(name = "phone", length = 20)
    private String phone;
    
    @Column(name = "email", length = 100)
    private String email;
    
    @Column(name = "status")
    private Integer status;
    
    @Column(name = "dept_sort")
    private Integer deptSort;
    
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
