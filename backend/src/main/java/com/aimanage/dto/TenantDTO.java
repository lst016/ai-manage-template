package com.aimanage.dto;

import java.time.LocalDateTime;

public class TenantDTO {
    private Long id;
    private String tenantCode;
    private String tenantName;
    private Integer tenantType;
    private Integer status;
    private String logo;
    private String contactUser;
    private String contactPhone;
    private String contactEmail;
    private LocalDateTime expireTime;
    private Integer maxUsers;
    private Long dataQuota;
    private String settings;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTenantCode() { return tenantCode; }
    public void setTenantCode(String tenantCode) { this.tenantCode = tenantCode; }
    public String getTenantName() { return tenantName; }
    public void setTenantName(String tenantName) { this.tenantName = tenantName; }
    public Integer getTenantType() { return tenantType; }
    public void setTenantType(Integer tenantType) { this.tenantType = tenantType; }
    public Integer getStatus() { return status; }
    public void setStatus(Integer status) { this.status = status; }
    public String getLogo() { return logo; }
    public void setLogo(String logo) { this.logo = logo; }
    public String getContactUser() { return contactUser; }
    public void setContactUser(String contactUser) { this.contactUser = contactUser; }
    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
    public LocalDateTime getExpireTime() { return expireTime; }
    public void setExpireTime(LocalDateTime expireTime) { this.expireTime = expireTime; }
    public Integer getMaxUsers() { return maxUsers; }
    public void setMaxUsers(Integer maxUsers) { this.maxUsers = maxUsers; }
    public Long getDataQuota() { return dataQuota; }
    public void setDataQuota(Long dataQuota) { this.dataQuota = dataQuota; }
    public String getSettings() { return settings; }
    public void setSettings(String settings) { this.settings = settings; }
    public LocalDateTime getCreateTime() { return createTime; }
    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }
    public LocalDateTime getUpdateTime() { return updateTime; }
    public void setUpdateTime(LocalDateTime updateTime) { this.updateTime = updateTime; }
}