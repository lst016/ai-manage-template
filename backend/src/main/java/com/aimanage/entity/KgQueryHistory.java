package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_kg_query_history")
public class KgQueryHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long graphId;
    private String queryText;
    private String queryType;
    private Integer resultCount;
    private Long executionTimeMs;
    private LocalDateTime createdAt;
    
    public Long getId() { return id; }
    public Long getGraphId() { return graphId; }
    public String getQueryText() { return queryText; }
    public String getQueryType() { return queryType; }
    public Integer getResultCount() { return resultCount; }
    public Long getExecutionTimeMs() { return executionTimeMs; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setGraphId(Long graphId) { this.graphId = graphId; }
    public void setQueryText(String queryText) { this.queryText = queryText; }
    public void setQueryType(String queryType) { this.queryType = queryType; }
    public void setResultCount(Integer resultCount) { this.resultCount = resultCount; }
    public void setExecutionTimeMs(Long executionTimeMs) { this.executionTimeMs = executionTimeMs; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
