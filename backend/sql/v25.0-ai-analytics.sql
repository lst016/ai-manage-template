-- AI洞察表
CREATE TABLE IF NOT EXISTS sys_ai_insight (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL COMMENT '表名',
    insight_type VARCHAR(50) NOT NULL COMMENT '类型: insight/trend/anomaly',
    title VARCHAR(255) NOT NULL COMMENT '标题',
    content TEXT COMMENT '内容',
    metrics TEXT COMMENT '关键指标JSON',
    generated_by VARCHAR(100) COMMENT '生成方式',
    create_by BIGINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_table_name (table_name),
    INDEX idx_create_by (create_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI洞察表';
