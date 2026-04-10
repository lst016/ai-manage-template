-- V35.0 Agent Memory & Custom Tools
-- Created: 2026-04-11

-- ============================================
-- Agent Memory 表
-- ============================================
CREATE TABLE IF NOT EXISTS `sys_agent_memory` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `agent_id` BIGINT NOT NULL COMMENT '代理ID',
    `memory_type` VARCHAR(20) NOT NULL DEFAULT 'SHORT_TERM' COMMENT '记忆类型: SHORT_TERM/LONG_TERM',
    `content` TEXT NOT NULL COMMENT '记忆内容',
    `embedding` JSON COMMENT '向量embedding',
    `importance` INT DEFAULT 0 COMMENT '重要性评分 0-100',
    `tags` VARCHAR(500) COMMENT '标签，逗号分隔',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `last_accessed_at` DATETIME COMMENT '最后访问时间',
    INDEX `idx_memory_agent_id` (`agent_id`),
    INDEX `idx_memory_type` (`memory_type`),
    INDEX `idx_memory_importance` (`importance`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Agent记忆表';

-- ============================================
-- Agent Tool 表
-- ============================================
CREATE TABLE IF NOT EXISTS `sys_agent_tool` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL COMMENT '工具名称',
    `description` TEXT COMMENT '工具描述',
    `category` VARCHAR(50) COMMENT '分类: DATA/CODE/API/CUSTOM',
    `param_schema` JSON COMMENT '参数schema',
    `code` TEXT COMMENT '执行逻辑代码',
    `status` VARCHAR(20) DEFAULT 'ACTIVE' COMMENT '状态: ACTIVE/INACTIVE',
    `created_by` BIGINT COMMENT '创建者',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX `idx_tool_status` (`status`),
    INDEX `idx_tool_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Agent工具表';

-- ============================================
-- Agent Tool Binding 表
-- ============================================
CREATE TABLE IF NOT EXISTS `sys_agent_tool_binding` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `agent_id` BIGINT NOT NULL COMMENT '代理ID',
    `tool_id` BIGINT NOT NULL COMMENT '工具ID',
    `config` JSON COMMENT '绑定配置',
    `priority` INT DEFAULT 0 COMMENT '优先级',
    `enabled` TINYINT DEFAULT 1 COMMENT '是否启用',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY `uk_agent_tool` (`agent_id`, `tool_id`),
    INDEX `idx_binding_agent_id` (`agent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Agent工具绑定表';

-- ============================================
-- Agent Tool Execution 表
-- ============================================
CREATE TABLE IF NOT EXISTS `sys_agent_tool_execution` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `agent_id` BIGINT NOT NULL COMMENT '代理ID',
    `tool_id` BIGINT NOT NULL COMMENT '工具ID',
    `execution_id` VARCHAR(100) COMMENT '执行ID',
    `status` VARCHAR(20) DEFAULT 'RUNNING' COMMENT '状态: RUNNING/COMPLETED/FAILED',
    `input_params` JSON COMMENT '输入参数',
    `output_result` TEXT COMMENT '输出结果',
    `error_message` TEXT COMMENT '错误信息',
    `execution_time_ms` INT COMMENT '执行耗时毫秒',
    `executed_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '执行时间',
    INDEX `idx_execution_agent_id` (`agent_id`),
    INDEX `idx_execution_status` (`status`),
    INDEX `idx_execution_time` (`executed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Agent工具执行记录表';

-- ============================================
-- Agent Collaboration Workflow 表
-- ============================================
CREATE TABLE IF NOT EXISTS `sys_agent_workflow` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(200) NOT NULL COMMENT '工作流名称',
    `description` TEXT COMMENT '工作流描述',
    `team_id` BIGINT COMMENT '关联团队ID',
    `workflow_config` JSON COMMENT '工作流配置',
    `status` VARCHAR(20) DEFAULT 'DRAFT' COMMENT '状态: DRAFT/ACTIVE/PAUSED',
    `created_by` BIGINT COMMENT '创建者',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX `idx_workflow_team_id` (`team_id`),
    INDEX `idx_workflow_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Agent协作工作流表';

-- ============================================
-- Agent Workflow Execution 表
-- ============================================
CREATE TABLE IF NOT EXISTS `sys_agent_workflow_execution` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `workflow_id` BIGINT NOT NULL COMMENT '工作流ID',
    `status` VARCHAR(20) DEFAULT 'RUNNING' COMMENT '状态: RUNNING/COMPLETED/FAILED',
    `progress` INT DEFAULT 0 COMMENT '进度 0-100',
    `result` JSON COMMENT '执行结果',
    `started_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '开始时间',
    `completed_at` DATETIME COMMENT '完成时间',
    INDEX `idx_wf_execution_workflow_id` (`workflow_id`),
    INDEX `idx_wf_execution_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Agent工作流执行记录表';

-- ============================================
-- 种子数据
-- ============================================

-- 插入示例工具
INSERT INTO `sys_agent_tool` (`name`, `description`, `category`, `status`) VALUES
('data_query', '执行数据库查询并返回结果', 'DATA', 'ACTIVE'),
('file_read', '读取文件内容', 'CODE', 'ACTIVE'),
('http_request', '发送HTTP请求', 'API', 'ACTIVE'),
('code_execute', '执行代码片段', 'CODE', 'ACTIVE');
