package com.aimanage.dto;

import java.util.List;

public class PermissionDTO {
    private Long id;
    private String permissionCode;
    private String permissionName;
    private Long parentId;
    private Integer permissionType;
    private String path;
    private String component;
    private String icon;
    private Integer menuSort;
    private Integer isVisible;
    private Integer status;
    private List<PermissionDTO> children;
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPermissionCode() { return permissionCode; }
    public void setPermissionCode(String permissionCode) { this.permissionCode = permissionCode; }
    public String getPermissionName() { return permissionName; }
    public void setPermissionName(String permissionName) { this.permissionName = permissionName; }
    public Long getParentId() { return parentId; }
    public void setParentId(Long parentId) { this.parentId = parentId; }
    public Integer getPermissionType() { return permissionType; }
    public void setPermissionType(Integer permissionType) { this.permissionType = permissionType; }
    public String getPath() { return path; }
    public void setPath(String path) { this.path = path; }
    public String getComponent() { return component; }
    public void setComponent(String component) { this.component = component; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
    public Integer getMenuSort() { return menuSort; }
    public void setMenuSort(Integer menuSort) { this.menuSort = menuSort; }
    public Integer getIsVisible() { return isVisible; }
    public void setIsVisible(Integer isVisible) { this.isVisible = isVisible; }
    public Integer getStatus() { return status; }
    public void setStatus(Integer status) { this.status = status; }
    public List<PermissionDTO> getChildren() { return children; }
    public void setChildren(List<PermissionDTO> children) { this.children = children; }
}