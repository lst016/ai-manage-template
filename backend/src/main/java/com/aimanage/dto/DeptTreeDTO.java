package com.aimanage.dto;

import java.util.List;

/**
 * 部门树节点 DTO
 */
public class DeptTreeDTO {
    
    private Long id;
    private Long parentId;
    private String deptName;
    private String deptCode;
    private Integer sortOrder;
    private Long leaderUserId;
    private Integer status;
    private List<DeptTreeDTO> children;
    
    public DeptTreeDTO() {
    }
    
    public DeptTreeDTO(Long id, Long parentId, String deptName, String deptCode) {
        this.id = id;
        this.parentId = parentId;
        this.deptName = deptName;
        this.deptCode = deptCode;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Long getParentId() { return parentId; }
    public void setParentId(Long parentId) { this.parentId = parentId; }
    
    public String getDeptName() { return deptName; }
    public void setDeptName(String deptName) { this.deptName = deptName; }
    
    public String getDeptCode() { return deptCode; }
    public void setDeptCode(String deptCode) { this.deptCode = deptCode; }
    
    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
    
    public Long getLeaderUserId() { return leaderUserId; }
    public void setLeaderUserId(Long leaderUserId) { this.leaderUserId = leaderUserId; }
    
    public Integer getStatus() { return status; }
    public void setStatus(Integer status) { this.status = status; }
    
    public List<DeptTreeDTO> getChildren() { return children; }
    public void setChildren(List<DeptTreeDTO> children) { this.children = children; }
}