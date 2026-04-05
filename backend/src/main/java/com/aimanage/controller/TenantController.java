package com.aimanage.controller;

import com.aimanage.context.TenantContext;
import com.aimanage.dto.TenantDTO;
import com.aimanage.service.TenantService;
import com.aimanage.controller.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tenant")
public class TenantController {
    
    @Autowired
    private TenantService tenantService;
    
    @GetMapping("/list")
    public Result<List<TenantDTO>> list() {
        return Result.success(tenantService.listTenants());
    }
    
    @GetMapping("/{id}")
    public Result<TenantDTO> get(@PathVariable Long id) {
        return tenantService.getTenant(id)
                .map(Result::success)
                .orElse(Result.error("Tenant not found"));
    }
    
    @PostMapping("/create")
    public Result<TenantDTO> create(@RequestBody TenantDTO dto) {
        TenantDTO created = tenantService.createTenant(dto);
        return Result.success(created);
    }
    
    @PutMapping("/update")
    public Result<TenantDTO> update(@RequestBody TenantDTO dto) {
        TenantDTO updated = tenantService.updateTenant(dto);
        return Result.success(updated);
    }
    
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        tenantService.deleteTenant(id);
        return Result.success(null);
    }
    
    @PutMapping("/{id}/status")
    public Result<Void> updateStatus(@PathVariable Long id, @RequestParam Integer status) {
        tenantService.updateStatus(id, status);
        return Result.success(null);
    }
}
