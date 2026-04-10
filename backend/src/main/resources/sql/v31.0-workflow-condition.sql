CREATE TABLE IF NOT EXISTS sys_workflow_condition (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workflow_id BIGINT COMMENT '关联工作流ID',
    node_id BIGINT COMMENT '关联节点ID',
    condition_name VARCHAR(128) COMMENT '条件名称',
    condition_expression TEXT COMMENT '条件表达式 (JSON)',
    condition_type VARCHAR(32) DEFAULT 'BRANCH' COMMENT '类型: BRANCH/FILTER/GATE',
    priority INT DEFAULT 0 COMMENT '优先级',
    description VARCHAR(255) COMMENT '描述',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_workflow_id (workflow_id),
    INDEX idx_node_id (node_id)
) COMMENT '工作流条件表';
