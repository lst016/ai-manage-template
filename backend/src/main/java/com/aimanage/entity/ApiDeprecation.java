package com.aimanage.entity;

import lombok.Data;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_api_deprecation")
@Data
public class ApiDeprecation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "api_version_id")
    private Long apiVersionId;
    
    @Column(name = "api_path", nullable = false)
    private String apiPath;
    
    @Column(name = "sunset_date")
    private LocalDate sunsetDate;
    
    @Column(name = "deprecation_reason")
    private String deprecationReason;
    
    @Column(name = "migration_guide", columnDefinition = "TEXT")
    private String migrationGuide;
    
    @Column(name = "notice_sent")
    private Boolean noticeSent;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    public ApiDeprecation() {}
    
    public ApiDeprecation(Long apiVersionId, String apiPath, LocalDate sunsetDate) {
        this.apiVersionId = apiVersionId;
        this.apiPath = apiPath;
        this.sunsetDate = sunsetDate;
        this.noticeSent = false;
        this.createdAt = LocalDateTime.now();
    }
}
