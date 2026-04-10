CREATE TABLE IF NOT EXISTS sys_api_version (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    api_name VARCHAR(128) NOT NULL COMMENT 'API名称',
    version VARCHAR(32) NOT NULL COMMENT '版本号',
    status VARCHAR(32) DEFAULT 'ACTIVE' COMMENT '状态: ACTIVE/DEPRECATED/RETIRED',
    deprecation_date DATE COMMENT '废弃日期',
    retirement_date DATE COMMENT '下线日期',
    changelog TEXT COMMENT '变更日志',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_api_name (api_name),
    INDEX idx_status (status)
) COMMENT 'API版本表';

CREATE TABLE IF NOT EXISTS sys_api_deprecation (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    api_version_id BIGINT COMMENT '关联API版本ID',
    api_path VARCHAR(255) NOT NULL COMMENT 'API路径',
    sunset_date DATE COMMENT '停用日期',
    deprecation_reason VARCHAR(255) COMMENT '废弃原因',
    migration_guide TEXT COMMENT '迁移指南',
    notice_sent TINYINT(1) DEFAULT 0 COMMENT '是否已发送通知',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_api_path (api_path),
    INDEX idx_sunset_date (sunset_date)
) COMMENT 'API废弃记录表';

CREATE TABLE IF NOT EXISTS sys_rate_limit_tier (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tier_name VARCHAR(32) NOT NULL COMMENT '等级名称: FREE/STANDARD/PREMIUM/ENTERPRISE',
    requests_per_hour INT DEFAULT 100 COMMENT '每小时请求限制',
    burst_limit INT DEFAULT 10 COMMENT '突发限制',
    concurrent_limit INT DEFAULT 5 COMMENT '并发限制',
    description VARCHAR(255) COMMENT '描述'
) COMMENT 'API限流等级表';

INSERT INTO sys_rate_limit_tier (tier_name, requests_per_hour, burst_limit, concurrent_limit, description) VALUES
('FREE', 100, 10, 5, '免费套餐'),
('STANDARD', 1000, 50, 10, '标准套餐'),
('PREMIUM', 10000, 200, 50, '高级套餐'),
('ENTERPRISE', -1, -1, -1, '企业无限');
