-- V29.0 Enterprise SaaS Extension
-- New tables for tenant config, SSO, compliance export, and audit archive

-- ============================================
-- Tenant Configuration Table
-- ============================================
CREATE TABLE IF NOT EXISTS sys_tenant_config (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    config_key VARCHAR(100) NOT NULL,
    config_value TEXT,
    config_type VARCHAR(50),
    description VARCHAR(500),
    category VARCHAR(50),
    is_encrypted BOOLEAN DEFAULT FALSE,
    is_system BOOLEAN DEFAULT FALSE,
    created_by BIGINT,
    updated_by BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_config (tenant_id, config_key),
    INDEX idx_tenant_category (tenant_id, category),
    UNIQUE KEY uk_tenant_config_key (tenant_id, config_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SSO Provider Table
-- ============================================
CREATE TABLE IF NOT EXISTS sys_sso_provider (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    provider_type VARCHAR(50) NOT NULL COMMENT 'OAUTH2, SAML, LDAP, OIDC',
    provider_name VARCHAR(100) NOT NULL COMMENT 'google, azure, okta, onelogin',
    client_id VARCHAR(255),
    client_secret VARCHAR(500) COMMENT 'Encrypted',
    authorization_url VARCHAR(500),
    token_url VARCHAR(500),
    user_info_url VARCHAR(500),
    jwks_uri VARCHAR(500),
    issuer VARCHAR(255),
    scopes VARCHAR(500),
    redirect_uri VARCHAR(500),
    logout_url VARCHAR(500),
    saml_metadata_url VARCHAR(500),
    saml_entity_id VARCHAR(255),
    saml_acs_url VARCHAR(500),
    attribute_mapping TEXT COMMENT 'JSON: email->mail, name->displayName',
    is_enabled BOOLEAN DEFAULT TRUE,
    is_default BOOLEAN DEFAULT FALSE,
    auto_provisioning BOOLEAN DEFAULT TRUE COMMENT 'Auto-create local users',
    sync_groups BOOLEAN DEFAULT TRUE,
    created_by BIGINT,
    updated_by BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sso_tenant (tenant_id),
    INDEX idx_sso_type_enabled (tenant_id, is_enabled),
    UNIQUE KEY uk_tenant_provider (tenant_id, provider_type, provider_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SSO User Table
-- ============================================
CREATE TABLE IF NOT EXISTS sys_sso_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    provider_id BIGINT NOT NULL,
    provider_user_id VARCHAR(255) NOT NULL,
    local_user_id BIGINT COMMENT 'Linked local user',
    email VARCHAR(255),
    display_name VARCHAR(255),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    avatar_url VARCHAR(500),
    `groups` VARCHAR(1000) COMMENT 'Comma-separated group names',
    raw_attributes TEXT COMMENT 'JSON of raw provider attributes',
    access_token VARCHAR(1000) COMMENT 'Encrypted',
    refresh_token VARCHAR(1000) COMMENT 'Encrypted',
    token_expires_at DATETIME,
    last_sync_at DATETIME,
    is_active BOOLEAN DEFAULT TRUE,
    is_linked BOOLEAN DEFAULT FALSE COMMENT 'Linked to local account',
    linked_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_provider_user (provider_id, provider_user_id),
    INDEX idx_sso_local_user (local_user_id),
    INDEX idx_sso_email (email),
    INDEX idx_sso_provider (provider_id),
    FOREIGN KEY (provider_id) REFERENCES sys_sso_provider(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Compliance Export Table
-- ============================================
CREATE TABLE IF NOT EXISTS sys_compliance_export (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    export_type VARCHAR(50) NOT NULL COMMENT 'GDPR, SOC2, HIPAA, ISO27001, CUSTOM',
    export_format VARCHAR(20) COMMENT 'PDF, CSV, JSON, XLSX, ZIP',
    status VARCHAR(30) DEFAULT 'PENDING' COMMENT 'PENDING, PROCESSING, COMPLETED, FAILED',
    template_id BIGINT,
    template_name VARCHAR(100),
    date_from DATETIME,
    date_to DATETIME,
    scope_filter TEXT COMMENT 'JSON filter criteria',
    include_sections VARCHAR(500) COMMENT 'Comma-separated section names',
    file_path VARCHAR(500) COMMENT 'Path to generated file',
    file_size BIGINT,
    record_count INT,
    error_message VARCHAR(1000),
    requested_by BIGINT,
    approved_by BIGINT,
    approved_at DATETIME,
    generated_by BIGINT,
    generated_at DATETIME,
    downloaded_at DATETIME,
    downloaded_by BIGINT,
    download_count INT DEFAULT 0,
    retention_days INT COMMENT 'Days to retain before auto-deletion',
    expires_at DATETIME,
    metadata TEXT COMMENT 'JSON additional metadata',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_export_tenant (tenant_id),
    INDEX idx_export_status (tenant_id, status),
    INDEX idx_export_type (tenant_id, export_type),
    INDEX idx_export_dates (tenant_id, created_at),
    INDEX idx_export_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Export Template Table
-- ============================================
CREATE TABLE IF NOT EXISTS sys_export_template (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    template_name VARCHAR(100) NOT NULL,
    template_type VARCHAR(50) COMMENT 'GDPR, SOC2, HIPAA, ISO27001, CUSTOM',
    description VARCHAR(500),
    template_config TEXT COMMENT 'JSON configuration',
    sections TEXT COMMENT 'JSON array of sections',
    filters TEXT COMMENT 'JSON filter definitions',
    format_options TEXT COMMENT 'JSON format-specific options',
    is_shared BOOLEAN DEFAULT FALSE COMMENT 'Available to all tenants',
    is_system BOOLEAN DEFAULT FALSE COMMENT 'System template, read-only',
    is_active BOOLEAN DEFAULT TRUE,
    version INT DEFAULT 1,
    usage_count INT DEFAULT 0,
    last_used_at DATETIME,
    created_by BIGINT,
    updated_by BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_template_tenant (tenant_id),
    INDEX idx_template_type (tenant_id, template_type),
    INDEX idx_template_shared (is_shared, is_active),
    UNIQUE KEY uk_tenant_template_name (tenant_id, template_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Audit Archive Table (Enhanced)
-- ============================================
CREATE TABLE IF NOT EXISTS sys_audit_archive (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    original_id BIGINT COMMENT '原始审计日志 ID',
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
    archive_batch VARCHAR(50) COMMENT '归档批次号',
    retention_until DATETIME COMMENT '保留截止日期',
    checksum VARCHAR(64) COMMENT '数据完整性校验',
    compression_type VARCHAR(20) COMMENT 'NONE, GZIP, LZ4',
    archive_size BIGINT COMMENT '压缩后大小',
    is_verified BOOLEAN DEFAULT FALSE COMMENT '数据完整性验证',
    verified_at DATETIME,
    INDEX idx_archive_tenant (tenant_id),
    INDEX idx_archive_batch (tenant_id, archive_batch),
    INDEX idx_archive_table (tenant_id, table_name),
    INDEX idx_archive_dates (tenant_id, archived_at),
    INDEX idx_archive_retention (retention_until),
    INDEX idx_archive_original (original_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Default System Configurations
-- ============================================
INSERT INTO sys_tenant_config (tenant_id, config_key, config_value, config_type, category, is_system, description) VALUES
(0, 'system.max_users', '1000', 'NUMBER', 'GENERAL', TRUE, 'Maximum number of users per tenant'),
(0, 'system.session_timeout', '3600', 'NUMBER', 'SECURITY', TRUE, 'Session timeout in seconds'),
(0, 'system.password_min_length', '8', 'NUMBER', 'SECURITY', TRUE, 'Minimum password length'),
(0, 'system.audit_retention_days', '2555', 'NUMBER', 'GENERAL', TRUE, 'Audit log retention days (7 years)'),
(0, 'system.export_retention_days', '90', 'NUMBER', 'GENERAL', TRUE, 'Export file retention days'),
(0, 'feature.sso_enabled', 'true', 'BOOLEAN', 'FEATURE', TRUE, 'Enable SSO functionality'),
(0, 'feature.compliance_enabled', 'true', 'BOOLEAN', 'FEATURE', TRUE, 'Enable compliance export'),
(0, 'feature.audit_archive_enabled', 'true', 'BOOLEAN', 'FEATURE', TRUE, 'Enable audit archiving');

-- ============================================
-- Default Export Templates
-- ============================================
INSERT INTO sys_export_template (tenant_id, template_name, template_type, description, sections, is_shared, is_system) VALUES
(0, 'GDPR Data Subject Request', 'GDPR', 'Template for GDPR data subject access requests', 
    '["personal_data", "processing_activities", "data_sharing", "consent_records", "data_retention"]', 
    TRUE, TRUE),
(0, 'SOC 2 Type II Report', 'SOC2', 'Standard SOC 2 compliance report template',
    '["security_controls", "availability", "processing_integrity", "confidentiality", "privacy"]',
    TRUE, TRUE),
(0, 'HIPAA Audit Trail', 'HIPAA', 'HIPAA compliance audit trail export',
    '["access_logs", "disclosure_logs", "risk_assessment", "policies"]',
    TRUE, TRUE),
(0, 'ISO 27001 ISMS Summary', 'ISO27001', 'ISO 27001 information security management summary',
    '["security_policy", "risk_assessment", "asset_inventory", "access_control", "incident_management"]',
    TRUE, TRUE);

-- ============================================
-- Add foreign key for compliance export template
-- ============================================
ALTER TABLE sys_compliance_export 
ADD CONSTRAINT fk_export_template 
FOREIGN KEY (template_id) REFERENCES sys_export_template(id) ON DELETE SET NULL;
