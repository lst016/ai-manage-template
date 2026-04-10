-- ES index metadata table
CREATE TABLE IF NOT EXISTS es_index_metadata (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(128) NOT NULL COMMENT '表名',
    index_name VARCHAR(128) NOT NULL COMMENT 'ES索引名',
    doc_count BIGINT DEFAULT 0 COMMENT '文档数',
    size_bytes BIGINT DEFAULT 0 COMMENT '索引大小(字节)',
    health VARCHAR(16) DEFAULT 'green' COMMENT '健康状态: green/yellow/red',
    mapping_config TEXT COMMENT 'Mapping配置JSON',
    settings_config TEXT COMMENT 'Settings配置JSON',
    last_refreshed_at DATETIME COMMENT '最后刷新时间',
    is_active TINYINT(1) DEFAULT 1 COMMENT '是否激活',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_index_name (index_name),
    INDEX idx_table_name (table_name),
    INDEX idx_health (health)
) COMMENT 'ES索引元数据表';
