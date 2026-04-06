package com.aimanage.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "scheduled_job")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ScheduledJob {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "job_name", length = 100, nullable = false)
    private String jobName;
    
    @Column(name = "job_group", length = 100)
    private String jobGroup;
    
    @Column(name = "cron_expression", length = 50)
    private String cronExpression;
    
    @Column(name = "target_class", length = 255)
    private String targetClass;
    
    @Column(name = "target_method", length = 100)
    private String targetMethod;
    
    @Column(name = "status")
    private Integer status;
    
    @Column(name = "description", length = 500)
    private String description;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
