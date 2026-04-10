package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_business_term")
public class BusinessTerm {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "term_key", unique = true, nullable = false)
    private String termKey;
    @Column(name = "term_name", nullable = false)
    private String termName;
    
    @Column(columnDefinition = "JSON")
    private String termAliases;
    
    private String definition;
    private String businessDefinition;
    private String category;
    private String department;
    private Long ownerId;
    private String ownerName;
    private String formula;
    
    @Column(columnDefinition = "JSON")
    private String examples;
    
    @Column(columnDefinition = "JSON")
    private String relatedTerms;
    
    private String status;
    private Integer usageCount;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public String getTermKey() { return termKey; }
    public String getTermName() { return termName; }
    public String getTermAliases() { return termAliases; }
    public String getDefinition() { return definition; }
    public String getBusinessDefinition() { return businessDefinition; }
    public String getCategory() { return category; }
    public String getDepartment() { return department; }
    public Long getOwnerId() { return ownerId; }
    public String getOwnerName() { return ownerName; }
    public String getFormula() { return formula; }
    public String getExamples() { return examples; }
    public String getRelatedTerms() { return relatedTerms; }
    public String getStatus() { return status; }
    public Integer getUsageCount() { return usageCount; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setTermKey(String termKey) { this.termKey = termKey; }
    public void setTermName(String termName) { this.termName = termName; }
    public void setTermAliases(String termAliases) { this.termAliases = termAliases; }
    public void setDefinition(String definition) { this.definition = definition; }
    public void setBusinessDefinition(String businessDefinition) { this.businessDefinition = businessDefinition; }
    public void setCategory(String category) { this.category = category; }
    public void setDepartment(String department) { this.department = department; }
    public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }
    public void setFormula(String formula) { this.formula = formula; }
    public void setExamples(String examples) { this.examples = examples; }
    public void setRelatedTerms(String relatedTerms) { this.relatedTerms = relatedTerms; }
    public void setStatus(String status) { this.status = status; }
    public void setUsageCount(Integer usageCount) { this.usageCount = usageCount; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
