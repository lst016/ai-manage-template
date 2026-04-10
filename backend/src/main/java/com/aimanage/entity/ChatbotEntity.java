package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_chatbot_entity")
public class ChatbotEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long flowId;
    @Column(name = "entity_key", nullable = false)
    private String entityKey;
    private String entityName;
    private String entityType;
    
    @Column(nullable = false, columnDefinition = "JSON")
    private String extractionRule;
    
    @Column(columnDefinition = "JSON")
    private String synonyms;
    
    private String regexPattern;
    
    @Column(columnDefinition = "JSON")
    private String dictValues;
    
    private Boolean isRequired;
    private String validationRule;
    private String promptTemplate;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public Long getFlowId() { return flowId; }
    public String getEntityKey() { return entityKey; }
    public String getEntityName() { return entityName; }
    public String getEntityType() { return entityType; }
    public String getExtractionRule() { return extractionRule; }
    public String getSynonyms() { return synonyms; }
    public String getRegexPattern() { return regexPattern; }
    public String getDictValues() { return dictValues; }
    public Boolean getIsRequired() { return isRequired; }
    public String getValidationRule() { return validationRule; }
    public String getPromptTemplate() { return promptTemplate; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setFlowId(Long flowId) { this.flowId = flowId; }
    public void setEntityKey(String entityKey) { this.entityKey = entityKey; }
    public void setEntityName(String entityName) { this.entityName = entityName; }
    public void setEntityType(String entityType) { this.entityType = entityType; }
    public void setExtractionRule(String extractionRule) { this.extractionRule = extractionRule; }
    public void setSynonyms(String synonyms) { this.synonyms = synonyms; }
    public void setRegexPattern(String regexPattern) { this.regexPattern = regexPattern; }
    public void setDictValues(String dictValues) { this.dictValues = dictValues; }
    public void setIsRequired(Boolean isRequired) { this.isRequired = isRequired; }
    public void setValidationRule(String validationRule) { this.validationRule = validationRule; }
    public void setPromptTemplate(String promptTemplate) { this.promptTemplate = promptTemplate; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
