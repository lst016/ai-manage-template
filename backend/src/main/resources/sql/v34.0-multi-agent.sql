-- V34.0 Multi-Agent Orchestration Schema
-- 创建 Multi-Agent Team 管理系统表

-- ============================================
-- Agent Team 表
-- ============================================
CREATE TABLE IF NOT EXISTS `sys_agent_team` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL COMMENT '团队名称',
    `description` TEXT COMMENT '团队描述',
    `orchestration_mode` VARCHAR(50) NOT NULL COMMENT '编排模式: SEQUENTIAL/PARALLEL/HIERARCHICAL',
    `status` VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' COMMENT '状态: ACTIVE/INACTIVE/SUSPENDED',
    `created_by` VARCHAR(255) COMMENT '创建人',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX `idx_team_status` (`status`),
    INDEX `idx_team_created_by` (`created_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Agent团队表';

-- ============================================
-- Agent Team Member 表
-- ============================================
CREATE TABLE IF NOT EXISTS `sys_agent_team_member` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `team_id` BIGINT NOT NULL COMMENT '团队ID',
    `agent_id` BIGINT NOT NULL COMMENT 'Agent ID',
    `role` VARCHAR(50) NOT NULL COMMENT '角色: LEADER/MEMBER',
    `execution_order` INT DEFAULT 0 COMMENT '执行顺序',
    INDEX `idx_member_team_id` (`team_id`),
    INDEX `idx_member_agent_id` (`agent_id`),
    CONSTRAINT `fk_member_team` FOREIGN KEY (`team_id`) REFERENCES `sys_agent_team`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Agent团队成员表';

-- ============================================
-- Agent Team Execution 表
-- ============================================
CREATE TABLE IF NOT EXISTS `sys_agent_team_execution` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `team_id` BIGINT NOT NULL COMMENT '团队ID',
    `status` VARCHAR(50) NOT NULL DEFAULT 'RUNNING' COMMENT '执行状态: RUNNING/COMPLETED/FAILED/PAUSED',
    `started_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '开始时间',
    `completed_at` DATETIME COMMENT '完成时间',
    `result` TEXT COMMENT '执行结果JSON',
    INDEX `idx_execution_team_id` (`team_id`),
    INDEX `idx_execution_status` (`status`),
    CONSTRAINT `fk_execution_team` FOREIGN KEY (`team_id`) REFERENCES `sys_agent_team`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Agent团队执行记录表';

-- ============================================
-- Marketplace Agent 表
-- ============================================
CREATE TABLE IF NOT EXISTS `sys_marketplace_agent` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `agent_id` BIGINT NOT NULL COMMENT '原始Agent ID',
    `name` VARCHAR(255) NOT NULL COMMENT '市场名称',
    `description` TEXT COMMENT '描述',
    `category` VARCHAR(100) COMMENT '分类',
    `rating` DECIMAL(3,2) DEFAULT 0.00 COMMENT '评分',
    `install_count` INT DEFAULT 0 COMMENT '安装次数',
    `price` DECIMAL(10,2) DEFAULT 0.00 COMMENT '价格',
    `status` VARCHAR(50) DEFAULT 'PUBLISHED' COMMENT '状态: PUBLISHED/UNPUBLISHED/DEPRECATED',
    `capabilities` JSON COMMENT '能力列表JSON',
    `config_template` JSON COMMENT '配置模板JSON',
    `published_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX `idx_marketplace_status` (`status`),
    INDEX `idx_marketplace_category` (`category`),
    INDEX `idx_marketplace_install` (`install_count`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='市场Agent表';

-- ============================================
-- Agent Evaluation 表
-- ============================================
CREATE TABLE IF NOT EXISTS `sys_agent_evaluation` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL COMMENT '评估名称',
    `agent_id` BIGINT NOT NULL COMMENT 'Agent ID',
    `task_template` TEXT COMMENT '任务模板JSON',
    `success_criteria` TEXT COMMENT '成功标准JSON',
    `status` VARCHAR(50) DEFAULT 'DRAFT' COMMENT '状态: DRAFT/RUNNING/COMPLETED/FAILED',
    `score` DECIMAL(5,2) DEFAULT 0.00 COMMENT '评分',
    `results` JSON COMMENT '评估结果JSON',
    `started_at` DATETIME COMMENT '开始时间',
    `completed_at` DATETIME COMMENT '完成时间',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `last_run_at` DATETIME COMMENT '最后运行时间',
    INDEX `idx_evaluation_agent_id` (`agent_id`),
    INDEX `idx_evaluation_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Agent评估表';

-- ============================================
-- Agent Metrics 表
-- ============================================
CREATE TABLE IF NOT EXISTS `sys_agent_metrics` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `agent_id` BIGINT NOT NULL COMMENT 'Agent ID',
    `metric_type` VARCHAR(100) NOT NULL COMMENT '指标类型',
    `metric_value` DECIMAL(15,4) NOT NULL COMMENT '指标值',
    `recorded_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '记录时间',
    INDEX `idx_metrics_agent_id` (`agent_id`),
    INDEX `idx_metrics_type` (`metric_type`),
    INDEX `idx_metrics_recorded_at` (`recorded_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Agent指标表';

-- ============================================
-- 种子数据
-- ============================================

-- 插入示例团队1 - 顺序执行团队
INSERT INTO `sys_agent_team` (`id`, `name`, `description`, `orchestration_mode`, `status`, `created_by`, `created_at`) VALUES
(1, '数据分析团队', '专门处理数据分析任务的Agent团队', 'SEQUENTIAL', 'ACTIVE', 'system', NOW());

-- 插入示例团队2 - 并行执行团队
INSERT INTO `sys_agent_team` (`id`, `name`, `description`, `orchestration_mode`, `status`, `created_by`, `created_at`) VALUES
(2, '内容生成团队', '并行处理多渠道内容生成的Agent团队', 'PARALLEL', 'ACTIVE', 'system', NOW());

-- 插入示例团队成员
INSERT INTO `sys_agent_team_member` (`team_id`, `agent_id`, `role`, `execution_order`) VALUES
(1, 1, 'LEADER', 1),
(1, 2, 'MEMBER', 2),
(1, 3, 'MEMBER', 3),
(2, 4, 'LEADER', 1),
(2, 5, 'MEMBER', 2),
(2, 6, 'MEMBER', 3);

-- 插入市场Agent示例
INSERT INTO `sys_marketplace_agent` (`agent_id`, `name`, `description`, `category`, `rating`, `install_count`, `price`, `status`, `published_at`) VALUES
(1, '智能数据分析Agent', '提供强大的数据分析能力，支持多维度统计和可视化', 'analytics', 4.50, 128, 99.00, 'PUBLISHED', NOW()),
(2, '内容创作助手', '自动生成高质量营销内容，支持多平台适配', 'content', 4.75, 256, 149.00, 'PUBLISHED', NOW());
