package com.aimanage.dto;

import lombok.Data;
import java.util.List;

@Data
public class RoleDTO {
    private Long id;
    private String roleCode;
    private String roleName;
    private Long tenantId;
    private String tenantName;
    private Integer roleType;
    private Integer status;
    private Integer roleSort;
    private Integer dataScope;
    private String menuIds;
    private String description;
    private List<String> permissionCodes;
}
