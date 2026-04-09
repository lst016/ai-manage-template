-- V29.0 Enterprise SaaS Features
-- Created: 2026-04-09
-- Features: Tenant Config, SSO, Compliance Export, Audit Archive

-- =====================================================
-- Table: sys_tenant_config (租户配置)
-- =====================================================
CREATE TABLE IF NOT EXISTS sys_tenant_config (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    config_key VARCHAR(100) NOT NULL,
    config_value TEXT,
    config_type VARCHAR(50) DEFAULT 'STRING', -- STRING, JSON, NUMBER, BOOLEAN
    description VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_tenant_key (tenant_id, config_key),
    INDEX idx_tenant_id (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='租户配置表';

-- =====================================================
-- Table: sys_sso_provider (SSO提供商)
-- =====================================================
CREATE TABLE IF NOT EXISTS sys_sso_provider (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    provider_type VARCHAR(50) NOT NULL, -- GOOGLE, GITHUB, DINGTALK, WECHAT, SAML2
    client_id VARCHAR(255),
    client_secret VARCHAR(500), -- encrypted
    authorization_url VARCHAR(500),
    token_url VARCHAR(500),
    userinfo_url VARCHAR(500),
    jwks_url VARCHAR(500),
    enabled BOOLEAN DEFAULT TRUE,
    display_name VARCHAR(100),
    icon_url VARCHAR(500),
    scope VARCHAR(255), -- space-separated scopes
    extra_config TEXT, -- JSON for additional config
    sort_order INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_provider_type (provider_type),
    INDEX idx_enabled (enabled),
    INDEX idx_sort_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='SSO提供商配置表';

-- =====================================================
-- Table: sys_sso_user_link (SSO用户关联)
-- =====================================================
CREATE TABLE IF NOT EXISTS sys_sso_user_link (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    provider_type VARCHAR(50) NOT NULL, -- OAuth2, SAML2
    provider_name VARCHAR(100), -- google, github, okta, etc.
    provider_user_id VARCHAR(255) NOT NULL,
    provider_email VARCHAR(255),
    provider_nickname VARCHAR(100),
    provider_avatar VARCHAR(500),
    access_token VARCHAR(1000), -- encrypted
    refresh_token VARCHAR(1000), -- encrypted
    token_expires_at DATETIME,
    linked_at DATETIME NOT NULL,
    unlinked_at DATETIME,
    active BOOLEAN DEFAULT TRUE,
    INDEX idx_user_id (user_id),
    INDEX idx_provider (provider_type, provider_user_id),
    INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='SSO用户关联表';

-- =====================================================
-- Table: sys_compliance_export (合规导出)
-- =====================================================
CREATE TABLE IF NOT EXISTS sys_compliance_export (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT,
    export_type VARCHAR(50) NOT NULL, -- AUDIT_REPORT, DATA_EXPORT, USER_ACTIVITY, SECURITY_REPORT
    format VARCHAR(20) NOT NULL, -- PDF, Excel, Word, CSV
    title VARCHAR(255),
    parameters TEXT, -- JSON: dateRange, tableNames, userIds, etc.
    status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, PROCESSING, COMPLETED, FAILED
    file_path VARCHAR(500),
    file_size BIGINT,
    download_count INT DEFAULT 0,
    error_message VARCHAR(1000),
    created_by BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='合规导出记录表';

-- =====================================================
-- Table: sys_audit_archive (审计归档)
-- =====================================================
CREATE TABLE IF NOT EXISTS sys_audit_archive (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    original_id BIGINT, -- 原始审计日志 ID
    tenant_id BIGINT,
    table_name VARCHAR(100),
    operation VARCHAR(50),
    record_id VARCHAR(100),
    old_value TEXT,
    new_value TEXT,
    user_id BIGINT,
    username VARCHAR(100),
    ip_address VARCHAR(50),
    details TEXT,
    created_at DATETIME,
    archived_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    archive_batch VARCHAR(50), -- 归档批次号
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_table_name (table_name),
    INDEX idx_operation (operation),
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at),
    INDEX idx_archived_at (archived_at),
    INDEX idx_archive_batch (archive_batch)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审计归档表';

-- =====================================================
-- Insert default SSO providers
-- =====================================================
INSERT INTO sys_sso_provider (provider_type, display_name, client_id, authorization_url, token_url, userinfo_url, scope, enabled, sort_order) VALUES
('OAuth2', 'Google', '', 'https://accounts.google.com/o/oauth2/v2/auth', 'https://oauth2.googleapis.com/token', 'https://www.googleapis.com/oauth2/v3/userinfo', 'openid profile email', 1, 10),
('OAuth2', 'GitHub', '', 'https://github.com/login/oauth/authorize', 'https://github.com/login/oauth/access_token', 'https://api.github.com/user', 'read:user user:email', 1, 20),
('OAuth2', 'DingTalk', '', 'https://login.dingtalk.com/oauth2/auth', 'https://api.dingtalk.com/oauth2/token', 'https://api.dingtalk.com/oauth2/userinfo', 'openid', 1, 30),
('OAuth2', 'WeChat', '', 'https://open.weixin.qq.com/connect/qrconnect', 'https://api.weixin.qq.com/oauth2/access_token', 'https://api.weixin.qq.com/sns/userinfo', 'snsapi_login', 1, 40);