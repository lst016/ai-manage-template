package com.aimanage.dto;

import lombok.Data;
import java.util.List;

@Data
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
}
