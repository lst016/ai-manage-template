package com.aimanage.service;

import com.aimanage.dto.TenantDTO;
import com.aimanage.entity.SysTenant;
import com.aimanage.repository.SysTenantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TenantService {
    
    @Autowired
    private SysTenantRepository tenantRepository;
    
    public List<TenantDTO> listTenants() {
        return tenantRepository.findAll().stream()
                .filter(t -> t.getDeleted() == 0)
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
    
    public Optional<TenantDTO> getTenant(Long id) {
        return tenantRepository.findById(id)
                .filter(t -> t.getDeleted() == 0)
                .map(this::toDTO);
    }
    
    public Optional<SysTenant> getTenantEntity(Long id) {
        return tenantRepository.findById(id)
                .filter(t -> t.getDeleted() == 0);
    }
    
    @Transactional
    public TenantDTO createTenant(TenantDTO dto) {
        SysTenant tenant = new SysTenant();
        tenant.setTenantCode(dto.getTenantCode());
        tenant.setTenantName(dto.getTenantName());
        tenant.setTenantType(dto.getTenantType() != null ? dto.getTenantType() : 1);
        tenant.setStatus(dto.getStatus() != null ? dto.getStatus() : 1);
        tenant.setLogo(dto.getLogo());
        tenant.setContactUser(dto.getContactUser());
        tenant.setContactPhone(dto.getContactPhone());
        tenant.setContactEmail(dto.getContactEmail());
        tenant.setExpireTime(dto.getExpireTime());
        tenant.setMaxUsers(dto.getMaxUsers() != null ? dto.getMaxUsers() : 100);
        tenant.setDataQuota(dto.getDataQuota());
        tenant.setSettings(dto.getSettings());
        tenant.setCreateTime(LocalDateTime.now());
        tenant.setDeleted(0);
        
        SysTenant saved = tenantRepository.save(tenant);
        return toDTO(saved);
    }
    
    @Transactional
    public TenantDTO updateTenant(TenantDTO dto) {
        if (dto.getId() == null) {
            throw new IllegalArgumentException("Tenant ID is required for update");
        }
        
        SysTenant tenant = tenantRepository.findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("Tenant not found: " + dto.getId()));
        
        if (dto.getTenantName() != null) tenant.setTenantName(dto.getTenantName());
        if (dto.getTenantType() != null) tenant.setTenantType(dto.getTenantType());
        if (dto.getStatus() != null) tenant.setStatus(dto.getStatus());
        if (dto.getLogo() != null) tenant.setLogo(dto.getLogo());
        if (dto.getContactUser() != null) tenant.setContactUser(dto.getContactUser());
        if (dto.getContactPhone() != null) tenant.setContactPhone(dto.getContactPhone());
        if (dto.getContactEmail() != null) tenant.setContactEmail(dto.getContactEmail());
        if (dto.getExpireTime() != null) tenant.setExpireTime(dto.getExpireTime());
        if (dto.getMaxUsers() != null) tenant.setMaxUsers(dto.getMaxUsers());
        if (dto.getDataQuota() != null) tenant.setDataQuota(dto.getDataQuota());
        if (dto.getSettings() != null) tenant.setSettings(dto.getSettings());
        
        tenant.setUpdateTime(LocalDateTime.now());
        
        SysTenant saved = tenantRepository.save(tenant);
        return toDTO(saved);
    }
    
    @Transactional
    public void deleteTenant(Long id) {
        SysTenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found: " + id));
        tenant.setDeleted(1);
        tenant.setUpdateTime(LocalDateTime.now());
        tenantRepository.save(tenant);
    }
    
    @Transactional
    public void updateStatus(Long id, Integer status) {
        SysTenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found: " + id));
        tenant.setStatus(status);
        tenant.setUpdateTime(LocalDateTime.now());
        tenantRepository.save(tenant);
    }
    
    private TenantDTO toDTO(SysTenant tenant) {
        TenantDTO dto = new TenantDTO();
        dto.setId(tenant.getId());
        dto.setTenantCode(tenant.getTenantCode());
        dto.setTenantName(tenant.getTenantName());
        dto.setTenantType(tenant.getTenantType());
        dto.setStatus(tenant.getStatus());
        dto.setLogo(tenant.getLogo());
        dto.setContactUser(tenant.getContactUser());
        dto.setContactPhone(tenant.getContactPhone());
        dto.setContactEmail(tenant.getContactEmail());
        dto.setExpireTime(tenant.getExpireTime());
        dto.setMaxUsers(tenant.getMaxUsers());
        dto.setDataQuota(tenant.getDataQuota());
        dto.setSettings(tenant.getSettings());
        dto.setCreateTime(tenant.getCreateTime());
        dto.setUpdateTime(tenant.getUpdateTime());
        return dto;
    }
}
