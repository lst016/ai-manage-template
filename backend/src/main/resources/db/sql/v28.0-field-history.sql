CREATE TABLE IF NOT EXISTS sys_field_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(128) NOT NULL COMMENT '表名',
    record_id BIGINT NOT NULL COMMENT '记录ID',
    field_name VARCHAR(128) NOT NULL COMMENT '字段名',
    old_value TEXT COMMENT '旧值',
    new_value TEXT COMMENT '新值',
    change_type VARCHAR(32) DEFAULT 'UPDATE' COMMENT '变更类型: INSERT/UPDATE/DELETE',
    changed_by VARCHAR(128) COMMENT '变更人',
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_table_record (table_name, record_id),
    INDEX idx_field_name (field_name),
    INDEX idx_changed_at (changed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_api_analytics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    endpoint VARCHAR(256) NOT NULL COMMENT 'API 端点',
    method VARCHAR(16) COMMENT 'HTTP 方法',
    call_count BIGINT DEFAULT 0 COMMENT '调用次数',
    error_count BIGINT DEFAULT 0 COMMENT '错误次数',
    total_response_time_ms BIGINT DEFAULT 0 COMMENT '总响应时间(ms)',
    avg_response_time_ms BIGINT DEFAULT 0 COMMENT '平均响应时间(ms)',
    max_response_time_ms BIGINT DEFAULT 0 COMMENT '最大响应时间(ms)',
    min_response_time_ms BIGINT DEFAULT 0 COMMENT '最小响应时间(ms)',
    last_called_at TIMESTAMP NULL COMMENT '最后调用时间',
    stat_date DATE COMMENT '统计日期',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_endpoint_date (endpoint, stat_date),
    INDEX idx_stat_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
