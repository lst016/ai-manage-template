-- V2.0 M2.8 配置管理增强
-- 执行时间: 2026-04-05

-- 页面配置表增加快照和版本字段（兼容已有数据库）
ALTER TABLE page_config ADD COLUMN IF NOT EXISTS config_snapshot LONGTEXT COMMENT '配置快照（JSON，存储历史版本）' AFTER config;
ALTER TABLE page_config ADD COLUMN IF NOT EXISTS config_version INT DEFAULT 1 COMMENT '配置版本号（独立计数）' AFTER config_snapshot;

-- 表关系配置表
CREATE TABLE IF NOT EXISTS table_relation (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    datasource_id BIGINT NOT NULL COMMENT '数据源ID',
    table_name VARCHAR(100) NOT NULL COMMENT '当前表名',
    relation_type VARCHAR(20) COMMENT '关联类型：many2one/one2many/many2many',
    foreign_table VARCHAR(100) COMMENT '关联的表',
    foreign_key VARCHAR(100) COMMENT '外键字段',
    primary_key VARCHAR(100) COMMENT '主键字段',
    relation_name VARCHAR(100) COMMENT '关系名称，如：订单-用户',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (datasource_id) REFERENCES datasource_config(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='表关联关系配置表';

-- 页面配置表增加多表支持（JSON格式存储）
ALTER TABLE page_config ADD COLUMN IF NOT EXISTS selected_tables JSON COMMENT '选中的表列表' AFTER datasource_id;
ALTER TABLE page_config ADD COLUMN IF NOT EXISTS table_relations JSON COMMENT '表关联关系' AFTER selected_tables;
