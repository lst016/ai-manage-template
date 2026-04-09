CREATE TABLE IF NOT EXISTS sys_workflow_trigger (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '触发器名称',
    description VARCHAR(500) COMMENT '描述',
    source_table VARCHAR(100) NOT NULL COMMENT '源表名',
    trigger_condition TEXT COMMENT '触发条件JSON',
    target_workflow_id BIGINT COMMENT '目标工作流ID',
    enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    create_by BIGINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_source_table (source_table),
    INDEX idx_enabled (enabled),
    INDEX idx_target_workflow (target_workflow_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工作流触发器表';

CREATE TABLE IF NOT EXISTS sys_workflow_trigger_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trigger_id BIGINT NOT NULL COMMENT '触发器ID',
    execution_id BIGINT COMMENT '工作流执行ID',
    trigger_status VARCHAR(20) NOT NULL COMMENT '状态: TRIGGERED/MATCHED/SKIPPED/FAILED',
    trigger_reason VARCHAR(500) COMMENT '执行说明',
    executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_trigger_id (trigger_id),
    INDEX idx_trigger_status (trigger_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工作流触发日志';
