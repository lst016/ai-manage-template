-- V20.0 Workflow and Webhook Module
-- Created: 2026-04-08

-- Workflow Definition Table
CREATE TABLE IF NOT EXISTS sys_workflow (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '工作流名称',
    description VARCHAR(500) COMMENT '描述',
    definition TEXT COMMENT '流程定义JSON',
    status VARCHAR(20) DEFAULT 'DRAFT' COMMENT 'DRAFT/ACTIVE/PAUSED',
    trigger_type VARCHAR(20) DEFAULT 'MANUAL' COMMENT 'MANUAL/SCHEDULE/EVENT',
    created_by BIGINT,
    created_at DATETIME,
    updated_at DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT '工作流定义';

-- Workflow Node Table
CREATE TABLE IF NOT EXISTS sys_workflow_node (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workflow_id BIGINT NOT NULL COMMENT '所属工作流ID',
    node_id VARCHAR(50) NOT NULL COMMENT '节点唯一标识',
    node_type VARCHAR(30) NOT NULL COMMENT 'ai_report/notify/update_data/condition/wait',
    node_name VARCHAR(100) COMMENT '节点名称',
    config TEXT COMMENT '节点配置JSON',
    position_x INT DEFAULT 0 COMMENT 'X坐标',
    position_y INT DEFAULT 0 COMMENT 'Y坐标',
    next_node_ids VARCHAR(255) COMMENT '后继节点，逗号分隔',
    created_at DATETIME,
    INDEX idx_workflow_id (workflow_id),
    INDEX idx_node_id (node_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT '工作流节点';

-- Workflow Execution Table
CREATE TABLE IF NOT EXISTS sys_workflow_execution (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workflow_id BIGINT NOT NULL COMMENT '工作流ID',
    status VARCHAR(20) DEFAULT 'PENDING' COMMENT 'PENDING/RUNNING/COMPLETED/FAILED/CANCELLED',
    trigger_type VARCHAR(20) DEFAULT 'MANUAL' COMMENT 'MANUAL/SCHEDULE/EVENT/WEBHOOK',
    started_at DATETIME COMMENT '开始时间',
    finished_at DATETIME COMMENT '结束时间',
    triggered_by BIGINT COMMENT '触发人',
    execution_data TEXT COMMENT '执行上下文JSON',
    created_at DATETIME,
    INDEX idx_workflow_id (workflow_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT '工作流执行记录';

-- Workflow Node Log Table
CREATE TABLE IF NOT EXISTS sys_workflow_node_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    execution_id BIGINT NOT NULL COMMENT '执行记录ID',
    node_id VARCHAR(50) COMMENT '节点ID',
    node_name VARCHAR(100) COMMENT '节点名称',
    status VARCHAR(20) DEFAULT 'PENDING' COMMENT 'PENDING/RUNNING/SUCCESS/FAILED/SKIPPED',
    input_data TEXT COMMENT '输入JSON',
    output_data TEXT COMMENT '输出JSON',
    error_message TEXT COMMENT '错误信息',
    started_at DATETIME,
    finished_at DATETIME,
    INDEX idx_execution_id (execution_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT '工作流节点执行日志';
