package com.aimanage.entity;

import lombok.Data;
import jakarta.persistence.*;

@Entity
@Table(name = "sys_rate_limit_tier")
@Data
public class RateLimitTier {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "tier_name", nullable = false)
    private String tierName; // FREE, STANDARD, PREMIUM, ENTERPRISE
    
    @Column(name = "requests_per_hour")
    private Integer requestsPerHour;
    
    @Column(name = "burst_limit")
    private Integer burstLimit;
    
    @Column(name = "concurrent_limit")
    private Integer concurrentLimit;
    
    @Column(name = "description")
    private String description;
    
    public RateLimitTier() {}
    
    public RateLimitTier(String tierName, Integer requestsPerHour, Integer burstLimit, Integer concurrentLimit) {
        this.tierName = tierName;
        this.requestsPerHour = requestsPerHour;
        this.burstLimit = burstLimit;
        this.concurrentLimit = concurrentLimit;
    }
}
