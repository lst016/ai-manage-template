-- API Key 管理表
CREATE TABLE IF NOT EXISTS api_key (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    api_key VARCHAR(64) NOT NULL UNIQUE COMMENT 'API Key',
    api_secret VARCHAR(128) NOT NULL COMMENT 'API Secret(加密存储)',
    name VARCHAR(100) NOT NULL COMMENT 'Key名称',
    tenant_id BIGINT DEFAULT 1 COMMENT '租户ID',
    permissions TEXT COMMENT '权限范围(JSON)',
    rate_limit INT DEFAULT 100 COMMENT '每分钟限流次数',
    is_enabled TINYINT DEFAULT 1 COMMENT '是否启用 0-禁用 1-启用',
    expires_at DATETIME DEFAULT NULL COMMENT '过期时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_api_key (api_key),
    INDEX idx_tenant (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API Key表';

-- 插入测试 API Key (key=test_key, secret=test_secret)
INSERT INTO api_key (api_key, api_secret, name, tenant_id, permissions, rate_limit) VALUES
('test_key_001', 'test_secret_001', '测试Key', 1, '[\"*\"]', 100);
