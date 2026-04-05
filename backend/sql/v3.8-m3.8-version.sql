-- V3.8: 配置版本管理表
-- 每次 page_config 更新时，自动创建版本快照
CREATE TABLE IF NOT EXISTS page_config_version (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    page_key VARCHAR(100) NOT NULL COMMENT '页面配置 key',
    version INT NOT NULL COMMENT '版本号（每个 page_key 独立计数，从1开始）',
    config_snapshot JSON NOT NULL COMMENT '配置快照（完整 JSON）',
    change_type VARCHAR(20) COMMENT '变更类型：create | update | rollback | import',
    created_by VARCHAR(100) COMMENT '操作人',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_page_key_version (page_key, version)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='页面配置版本历史表';
