package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_prompt_template")
public class PromptTemplate {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private String description;
    
    @Column(columnDefinition = "TEXT")
    private String templateContent; // 提示词模板内容，支持 {{variable}} 变量
    
    private String variables; // JSON格式变量定义 [{"name":"xxx","type":"string","required":true}]
    private Integer version;
    private Boolean isActive;
    private String category; // 模板分类
    private String createdBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // setters
    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setDescription(String description) { this.description = description; }
    public void setTemplateContent(String templateContent) { this.templateContent = templateContent; }
    public void setVariables(String variables) { this.variables = variables; }
    public void setVersion(Integer version) { this.version = version; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public void setCategory(String category) { this.category = category; }
    public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    
    // getters
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getTemplateContent() { return templateContent; }
    public String getVariables() { return variables; }
    public Integer getVersion() { return version; }
    public Boolean getIsActive() { return isActive; }
    public String getCategory() { return category; }
    public String getCreatedBy() { return createdBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
