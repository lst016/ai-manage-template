package com.aimanage.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "sys_model_router")
public class ModelRouter {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private String conditionField;
    private String conditionOperator;
    private String conditionValue;
    private String targetModelKey;
    private Integer priority;
    private Boolean isActive;
    
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getConditionField() { return conditionField; }
    public String getConditionOperator() { return conditionOperator; }
    public String getConditionValue() { return conditionValue; }
    public String getTargetModelKey() { return targetModelKey; }
    public Integer getPriority() { return priority; }
    public Boolean getIsActive() { return isActive; }
    
    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setConditionField(String conditionField) { this.conditionField = conditionField; }
    public void setConditionOperator(String conditionOperator) { this.conditionOperator = conditionOperator; }
    public void setConditionValue(String conditionValue) { this.conditionValue = conditionValue; }
    public void setTargetModelKey(String targetModelKey) { this.targetModelKey = targetModelKey; }
    public void setPriority(Integer priority) { this.priority = priority; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
