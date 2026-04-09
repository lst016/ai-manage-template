-- V27.0 流量治理：熔断器状态表
-- 创建时间: 2026-04-09

-- 熔断器状态表
CREATE TABLE IF NOT EXISTS `sys_circuit_breaker_state` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    `service_name` VARCHAR(100) NOT NULL UNIQUE COMMENT '服务名称',
    `state` VARCHAR(20) NOT NULL DEFAULT 'CLOSED' COMMENT '状态: CLOSED/OPEN/HALF_OPEN',
    `failure_count` INT DEFAULT 0 COMMENT '失败次数',
    `success_count` INT DEFAULT 0 COMMENT '成功次数（半开状态恢复用）',
    `last_failure_time` DATETIME COMMENT '最后失败时间',
    `last_state_change` DATETIME COMMENT '最后状态变更时间',
    `threshold_failure` INT DEFAULT 5 COMMENT '触发熔断的失败次数阈值',
    `threshold_success` INT DEFAULT 3 COMMENT '恢复的成功次数阈值',
    `timeout_seconds` INT DEFAULT 30 COMMENT '熔断超时时间（秒）',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_service_name` (`service_name`),
    INDEX `idx_state` (`state`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='熔断器状态表';

-- 插入默认服务熔断器配置
INSERT INTO `sys_circuit_breaker_state` (`service_name`, `state`, `threshold_failure`, `threshold_success`, `timeout_seconds`)
VALUES 
    ('ai-api', 'CLOSED', 5, 3, 30),
    ('mysql', 'CLOSED', 10, 5, 60),
    ('redis', 'CLOSED', 5, 3, 30),
    ('external-api', 'CLOSED', 3, 2, 60)
ON DUPLICATE KEY UPDATE service_name = service_name;
