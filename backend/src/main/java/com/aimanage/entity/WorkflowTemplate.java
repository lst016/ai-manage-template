package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "sys_workflow_template")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class WorkflowTemplate {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String name;
    
    @Column(length = 500)
    private String description;
    
    @Column(columnDefinition = "TEXT")
    private String definition;
    
    @Column(length = 50)
    private String category;
    
    @Column(name = "isbuiltin")
    private Boolean builtin;
    
    @Column(length = 20)
    private String status;
    
    @Column(name = "created_by")
    private Long createdBy;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    public static final String CATEGORY_APPROVAL = "APPROVAL";
    public static final String CATEGORY_DATA_SYNC = "DATA_SYNC";
    public static final String CATEGORY_REPORT = "REPORT";
    public static final String CATEGORY_NOTIFICATION = "NOTIFICATION";
}
