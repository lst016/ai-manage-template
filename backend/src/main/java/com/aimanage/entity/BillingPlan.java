package com.aimanage.entity;

import com.aimanage.entity.enums.BillingCycle;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_billing_plan")
public class BillingPlan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "billing_cycle", nullable = false)
    private BillingCycle billingCycle;
    
    @Column(columnDefinition = "JSON")
    private String features;
    
    @Column(name = "max_users")
    private Integer maxUsers;
    
    @Column(name = "max_storage")
    private Long maxStorage;
    
    @Column(name = "max_api_calls")
    private Long maxApiCalls;
    
    @Column(name = "is_active")
    private Boolean isActive;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public BigDecimal getPrice() { return price; }
    public BillingCycle getBillingCycle() { return billingCycle; }
    public String getFeatures() { return features; }
    public Integer getMaxUsers() { return maxUsers; }
    public Long getMaxStorage() { return maxStorage; }
    public Long getMaxApiCalls() { return maxApiCalls; }
    public Boolean getIsActive() { return isActive; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setDescription(String description) { this.description = description; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public void setBillingCycle(BillingCycle billingCycle) { this.billingCycle = billingCycle; }
    public void setFeatures(String features) { this.features = features; }
    public void setMaxUsers(Integer maxUsers) { this.maxUsers = maxUsers; }
    public void setMaxStorage(Long maxStorage) { this.maxStorage = maxStorage; }
    public void setMaxApiCalls(Long maxApiCalls) { this.maxApiCalls = maxApiCalls; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
