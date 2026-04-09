-- V26.0 Plugin Hook and Observability Schema
-- Plugin Hook System for extensibility

CREATE TABLE IF NOT EXISTS sys_plugin_hook (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    hook_type VARCHAR(50) NOT NULL,
    table_name VARCHAR(100),
    plugin_id BIGINT,
    hook_config TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    priority INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_hook_type (hook_type),
    INDEX idx_table_name (table_name),
    INDEX idx_plugin_id (plugin_id)
);

-- Plugin Version Tracking

CREATE TABLE IF NOT EXISTS sys_plugin_version (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    plugin_id BIGINT NOT NULL,
    version VARCHAR(20) NOT NULL,
    changelog TEXT,
    download_url VARCHAR(500),
    is_stable BOOLEAN DEFAULT FALSE,
    is_latest BOOLEAN DEFAULT FALSE,
    install_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_plugin_id (plugin_id),
    INDEX idx_version (version)
);

-- Encrypted Configuration Storage

CREATE TABLE IF NOT EXISTS sys_encrypted_config (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(100) NOT NULL UNIQUE,
    encrypted_value TEXT NOT NULL,
    algorithm VARCHAR(50) DEFAULT 'AES/GCM/NoPadding',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_config_key (config_key)
);
