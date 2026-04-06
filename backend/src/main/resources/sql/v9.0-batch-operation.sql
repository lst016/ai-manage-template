-- 批量操作记录表
CREATE TABLE IF NOT EXISTS sys_batch_operation (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    operation_type VARCHAR(50) NOT NULL COMMENT '操作类型: DELETE/UPDATE/EXPORT/IMPORT',
    table_name VARCHAR(100) NOT NULL COMMENT '目标表名',
    record_ids TEXT COMMENT '目标记录ID列表 (JSON)',
    conditions TEXT COMMENT '筛选条件 (JSON)',
    status VARCHAR(20) DEFAULT 'PENDING' COMMENT '状态: PENDING/RUNNING/SUCCESS/FAILED',
    total_count INT DEFAULT 0 COMMENT '总记录数',
    success_count INT DEFAULT 0 COMMENT '成功数',
    fail_count INT DEFAULT 0 COMMENT '失败数',
    error_message TEXT COMMENT '错误信息',
    operator_id BIGINT COMMENT '操作人ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 数据校验规则表
CREATE TABLE IF NOT EXISTS sys_validation_rule (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL COMMENT '表名',
    field_name VARCHAR(100) NOT NULL COMMENT '字段名',
    rule_type VARCHAR(50) NOT NULL COMMENT '规则类型: REQUIRED/UNIQUE/REGEX/RANGE/LENGTH',
    rule_config TEXT COMMENT '规则配置 (JSON)',
    error_message VARCHAR(500) COMMENT '错误提示',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
