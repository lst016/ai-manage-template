CREATE TABLE IF NOT EXISTS sys_data_classification (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(128) NOT NULL COMMENT '表名',
    column_name VARCHAR(128) COMMENT '字段名',
    sensitivity_level VARCHAR(32) DEFAULT 'INTERNAL' COMMENT '敏感级别: PUBLIC/INTERNAL/CONFIDENTIAL/SECRET',
    label VARCHAR(64) COMMENT '标签: PII/Financial/UserData/etc',
    description TEXT COMMENT '描述',
    tenant_id BIGINT DEFAULT 0 COMMENT '租户ID',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_table_name (table_name),
    INDEX idx_tenant_id (tenant_id)
) COMMENT '数据分类表';

CREATE TABLE IF NOT EXISTS sys_data_sensitivity_label (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    label_name VARCHAR(64) NOT NULL COMMENT '标签名',
    label_color VARCHAR(8) DEFAULT '#999999' COMMENT '标签颜色',
    description VARCHAR(255) COMMENT '描述',
    sort_order INT DEFAULT 0 COMMENT '排序',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT '敏感度标签表';

INSERT INTO sys_data_sensitivity_label (label_name, label_color, description, sort_order) VALUES
('PUBLIC', '#52c41a', '公开', 1),
('INTERNAL', '#1890ff', '内部', 2),
('CONFIDENTIAL', '#faad14', '机密', 3),
('SECRET', '#f5222d', '绝密', 4);
