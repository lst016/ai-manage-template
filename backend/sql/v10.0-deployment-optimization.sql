-- V10.0 部署优化相关配置表

-- 系统配置表（支持热更新）
CREATE TABLE IF NOT EXISTS sys_config (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    config_key VARCHAR(100) NOT NULL UNIQUE COMMENT '配置键',
    config_value TEXT COMMENT '配置值',
    config_type VARCHAR(20) DEFAULT 'string' COMMENT '类型: string, number, boolean, json',
    config_group VARCHAR(50) COMMENT '配置分组',
    description VARCHAR(200) COMMENT '描述',
    version INT DEFAULT 1 COMMENT '版本号',
    is_dynamic TINYINT DEFAULT 0 COMMENT '是否动态生效',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_config_key (config_key),
    INDEX idx_config_group (config_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

-- 插入默认配置
INSERT INTO sys_config (config_key, config_value, config_type, config_group, description, is_dynamic) VALUES
('system.cache.enabled', 'true', 'boolean', 'cache', '是否启用缓存', 1),
('system.cache.ttl', '30', 'number', 'cache', '缓存 TTL(分钟)', 1),
('system.ai.cache.enabled', 'true', 'boolean', 'ai', 'AI 响应缓存', 1),
('system.query.cache.enabled', 'true', 'boolean', 'query', '查询结果缓存', 1);
