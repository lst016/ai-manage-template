package com.aimanage.entity;

import lombok.Data;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_api_version")
@Data
public class ApiVersion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "api_name", nullable = false)
    private String apiName;
    
    @Column(name = "version", nullable = false)
    private String version; // v1, v2, etc.
    
    @Column(name = "status")
    private String status; // ACTIVE, DEPRECATED, RETIRED
    
    @Column(name = "deprecation_date")
    private LocalDate deprecationDate;
    
    @Column(name = "retirement_date")
    private LocalDate retirementDate;
    
    @Column(name = "changelog", columnDefinition = "TEXT")
    private String changelog;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    public ApiVersion() {}
    
    public ApiVersion(String apiName, String version) {
        this.apiName = apiName;
        this.version = version;
        this.status = "ACTIVE";
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
}
