CREATE TABLE IF NOT EXISTS sys_data_lineage (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    source_table VARCHAR(128) NOT NULL COMMENT '源表名',
    source_field VARCHAR(128) COMMENT '源字段',
    target_table VARCHAR(128) NOT NULL COMMENT '目标表名',
    target_field VARCHAR(128) COMMENT '目标字段',
    relation_type VARCHAR(32) DEFAULT 'DIRECT' COMMENT '关系类型: DIRECT/TRANSFORM/AGGREGATE',
    pipeline_id BIGINT COMMENT '关联的 Pipeline ID',
    description VARCHAR(512) COMMENT '描述',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_source (source_table),
    INDEX idx_target (target_table)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
