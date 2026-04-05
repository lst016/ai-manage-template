package com.aimanage.controller;

import com.aimanage.context.TenantContext;
import com.aimanage.dto.PermissionDTO;
import com.aimanage.dto.RoleDTO;
import com.aimanage.entity.SysPermission;
import com.aimanage.entity.SysRole;
import com.aimanage.entity.SysRolePermission;
import com.aimanage.repository.SysPermissionRepository;
import com.aimanage.repository.SysRolePermissionRepository;
import com.aimanage.repository.SysRoleRepository;
import com.aimanage.controller.Result;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/role")
public class RoleController {
    
    @Autowired
    private SysRoleRepository roleRepository;
    @Autowired
    private SysPermissionRepository permissionRepository;
    @Autowired
    private SysRolePermissionRepository rolePermissionRepository;
    @Autowired
    private ObjectMapper objectMapper;
    
    @GetMapping("/list")
    public Result<List<RoleDTO>> list() {
        List<SysRole> roles = roleRepository.findAll().stream()
                .filter(r -> r.getDeleted() == 0)
                .collect(Collectors.toList());
        List<RoleDTO> dtos = roles.stream().map(this::toDTO).collect(Collectors.toList());
        return Result.success(dtos);
    }
    
    @GetMapping("/{id}")
    public Result<RoleDTO> get(@PathVariable Long id) {
        return roleRepository.findById(id)
                .filter(r -> r.getDeleted() == 0)
                .map(r -> Result.success(toDTO(r)))
                .orElse(Result.error("Role not found"));
    }
    
    @PostMapping("/create")
    @Transactional
    public Result<RoleDTO> create(@RequestBody RoleDTO dto) {
        SysRole role = new SysRole();
        role.setRoleCode(dto.getRoleCode());
        role.setRoleName(dto.getRoleName());
        role.setTenantId(dto.getTenantId());
        role.setRoleType(dto.getRoleType() != null ? dto.getRoleType() : 2);
        role.setStatus(dto.getStatus() != null ? dto.getStatus() : 1);
        role.setRoleSort(dto.getRoleSort() != null ? dto.getRoleSort() : 0);
        role.setDataScope(dto.getDataScope() != null ? dto.getDataScope() : 1);
        role.setMenuIds(dto.getMenuIds());
        role.setDescription(dto.getDescription());
        role.setCreateTime(LocalDateTime.now());
        role.setDeleted(0);
        
        SysRole saved = roleRepository.save(role);
        return Result.success(toDTO(saved));
    }
    
    @PutMapping("/update")
    @Transactional
    public Result<RoleDTO> update(@RequestBody RoleDTO dto) {
        if (dto.getId() == null) return Result.error("Role ID is required");
        
        SysRole role = roleRepository.findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("Role not found"));
        
        if (dto.getRoleName() != null) role.setRoleName(dto.getRoleName());
        if (dto.getRoleType() != null) role.setRoleType(dto.getRoleType());
        if (dto.getStatus() != null) role.setStatus(dto.getStatus());
        if (dto.getRoleSort() != null) role.setRoleSort(dto.getRoleSort());
        if (dto.getDataScope() != null) role.setDataScope(dto.getDataScope());
        if (dto.getMenuIds() != null) role.setMenuIds(dto.getMenuIds());
        if (dto.getDescription() != null) role.setDescription(dto.getDescription());
        role.setUpdateTime(LocalDateTime.now());
        
        return Result.success(toDTO(roleRepository.save(role)));
    }
    
    @DeleteMapping("/{id}")
    @Transactional
    public Result<Void> delete(@PathVariable Long id) {
        SysRole role = roleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Role not found"));
        role.setDeleted(1);
        role.setUpdateTime(LocalDateTime.now());
        roleRepository.save(role);
        return Result.success(null);
    }
    
    @GetMapping("/{id}/permissions")
    public Result<List<String>> getPermissions(@PathVariable Long id) {
        List<SysRolePermission> rps = rolePermissionRepository.findByRoleId(id);
        List<String> codes = rps.stream()
                .map(rp -> permissionRepository.findById(rp.getPermissionId()).map(SysPermission::getPermissionCode).orElse(null))
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
        return Result.success(codes);
    }
    
    @PutMapping("/{id}/permissions")
    @Transactional
    public Result<Void> updatePermissions(@PathVariable Long id, @RequestBody Map<String, List<String>> body) {
        List<String> permissionCodes = body.get("permissionCodes");
        
        // 删除旧的关联
        List<SysRolePermission> oldRps = rolePermissionRepository.findByRoleId(id);
        rolePermissionRepository.deleteAll(oldRps);
        
        // 添加新的关联
        if (permissionCodes != null && !permissionCodes.isEmpty()) {
            for (String code : permissionCodes) {
                permissionRepository.findByPermissionCode(code).ifPresent(p -> {
                    SysRolePermission rp = new SysRolePermission();
                    rp.setRoleId(id);
                    rp.setPermissionId(p.getId());
                    rp.setCreateTime(LocalDateTime.now());
                    rolePermissionRepository.save(rp);
                });
            }
        }
        
        return Result.success(null);
    }
    
    @GetMapping("/menu/tree")
    public Result<List<PermissionDTO>> menuTree() {
        List<SysPermission> all = permissionRepository.findAll().stream()
                .filter(p -> p.getDeleted() == 0 && p.getStatus() == 1)
                .collect(Collectors.toList());
        return Result.success(buildTree(all, 0L));
    }
    
    private List<PermissionDTO> buildTree(List<SysPermission> all, Long parentId) {
        return all.stream()
                .filter(p -> Objects.equals(p.getParentId(), parentId))
                .map(p -> {
                    PermissionDTO dto = new PermissionDTO();
                    dto.setId(p.getId());
                    dto.setPermissionCode(p.getPermissionCode());
                    dto.setPermissionName(p.getPermissionName());
                    dto.setParentId(p.getParentId());
                    dto.setPermissionType(p.getPermissionType());
                    dto.setPath(p.getPath());
                    dto.setComponent(p.getComponent());
                    dto.setIcon(p.getIcon());
                    dto.setMenuSort(p.getMenuSort());
                    dto.setIsVisible(p.getIsVisible());
                    dto.setStatus(p.getStatus());
                    dto.setChildren(buildTree(all, p.getId()));
                    return dto;
                })
                .sorted(Comparator.comparingInt(p -> p.getMenuSort() != null ? p.getMenuSort() : 0))
                .collect(Collectors.toList());
    }
    
    private RoleDTO toDTO(SysRole role) {
        RoleDTO dto = new RoleDTO();
        dto.setId(role.getId());
        dto.setRoleCode(role.getRoleCode());
        dto.setRoleName(role.getRoleName());
        dto.setTenantId(role.getTenantId());
        dto.setRoleType(role.getRoleType());
        dto.setStatus(role.getStatus());
        dto.setRoleSort(role.getRoleSort());
        dto.setDataScope(role.getDataScope());
        dto.setMenuIds(role.getMenuIds());
        dto.setDescription(role.getDescription());
        return dto;
    }
}
