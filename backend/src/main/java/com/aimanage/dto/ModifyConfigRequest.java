package com.aimanage.dto;

/**
 * 配置修改请求
 */
public class ModifyConfigRequest {
    
    private String pageKey;   // 页面标识
    private String message;   // 用户修改意图描述
    
    public ModifyConfigRequest() {}
    
    public String getPageKey() { return pageKey; }
    public void setPageKey(String pageKey) { this.pageKey = pageKey; }
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
