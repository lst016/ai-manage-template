-- V30.0 可观测性建表SQL
-- 创建时间: 2026-04-10

-- ============================================
-- 1. 指标定义表 (sys_metric_definition)
-- ============================================
CREATE TABLE IF NOT EXISTS sys_metric_definition (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    name VARCHAR(100) NOT NULL COMMENT '指标名称',
    metric_key VARCHAR(100) NOT NULL UNIQUE COMMENT '指标Key',
    description VARCHAR(500) COMMENT '描述',
    unit VARCHAR(20) COMMENT '单位',
    metric_type VARCHAR(20) NOT NULL COMMENT '指标类型: COUNTER/GAUGE/HISTOGRAM',
    thresholds JSON COMMENT '阈值配置(JSON)',
    aggregation VARCHAR(50) COMMENT '聚合方式',
    tags JSON COMMENT '标签(JSON)',
    enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='指标定义表';

-- ============================================
-- 2. 告警规则表 (sys_alert_rule_v2)
-- ============================================
CREATE TABLE IF NOT EXISTS sys_alert_rule_v2 (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    name VARCHAR(100) NOT NULL COMMENT '规则名称',
    alert_key VARCHAR(100) NOT NULL UNIQUE COMMENT '告警Key',
    metric_id BIGINT COMMENT '关联指标ID',
    metric_key VARCHAR(100) COMMENT '指标Key',
    `condition` VARCHAR(10) NOT NULL COMMENT '条件: GT/GTE/LT/LTE/EQ/NEQ',
    threshold DOUBLE NOT NULL COMMENT '阈值',
    severity VARCHAR(10) NOT NULL COMMENT '严重程度: P1/P2/P3/P4',
    enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    cooldown_minutes INT DEFAULT 5 COMMENT '冷却时间(分钟)',
    notification_channel_ids JSON COMMENT '通知渠道ID列表(JSON)',
    description VARCHAR(500) COMMENT '描述',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_metric_key (metric_key),
    INDEX idx_enabled (enabled),
    INDEX idx_severity (severity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警规则表';

-- ============================================
-- 3. 告警渠道表 (sys_alert_channel_v2)
-- ============================================
CREATE TABLE IF NOT EXISTS sys_alert_channel_v2 (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    name VARCHAR(100) NOT NULL COMMENT '渠道名称',
    channel_type VARCHAR(20) NOT NULL COMMENT '渠道类型: EMAIL/SMS/WECHAT/DINGTALK/WEBHOOK/SLACK',
    config JSON COMMENT '渠道配置(JSON)',
    enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    description VARCHAR(500) COMMENT '描述',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_channel_type (channel_type),
    INDEX idx_enabled (enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警渠道表';

-- ============================================
-- 4. 告警事件表 (sys_alert_event_v2)
-- ============================================
CREATE TABLE IF NOT EXISTS sys_alert_event_v2 (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    rule_id BIGINT COMMENT '关联规则ID',
    channel_id BIGINT COMMENT '关联渠道ID',
    metric_value DOUBLE COMMENT '指标值',
    trigger_value DOUBLE COMMENT '触发阈值',
    severity VARCHAR(10) COMMENT '严重程度',
    status VARCHAR(20) NOT NULL DEFAULT 'TRIGGERED' COMMENT '状态: TRIGGERED/ACKNOWLEDGED/RESOLVED',
    triggered_at DATETIME COMMENT '触发时间',
    resolved_at DATETIME COMMENT '解决时间',
    acknowledged_at DATETIME COMMENT '确认时间',
    acknowledged_by VARCHAR(100) COMMENT '确认人',
    message TEXT COMMENT '告警消息',
    rule_name VARCHAR(100) COMMENT '规则名称',
    metric_key VARCHAR(100) COMMENT '指标Key',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_rule_id (rule_id),
    INDEX idx_channel_id (channel_id),
    INDEX idx_status (status),
    INDEX idx_severity (severity),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警事件表';

-- ============================================
-- 5. 告警订阅表 (sys_alert_subscription_v2)
-- ============================================
CREATE TABLE IF NOT EXISTS sys_alert_subscription_v2 (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    user_id BIGINT COMMENT '用户ID',
    rule_id BIGINT COMMENT '关联规则ID',
    channel_id BIGINT COMMENT '关联渠道ID',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_user_id (user_id),
    INDEX idx_rule_id (rule_id),
    INDEX idx_channel_id (channel_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警订阅表';

-- ============================================
-- 初始化测试数据
-- ============================================

-- 插入测试指标
INSERT INTO sys_metric_definition (name, metric_key, description, unit, metric_type, aggregation, enabled)
VALUES 
    ('CPU使用率', 'system.cpu.usage', '系统CPU使用率百分比', '%', 'GAUGE', 'avg', TRUE),
    ('内存使用率', 'system.memory.usage', '系统内存使用率百分比', '%', 'GAUGE', 'avg', TRUE),
    ('磁盘使用率', 'system.disk.usage', '系统磁盘使用率百分比', '%', 'GAUGE', 'max', TRUE),
    ('请求总数', 'http.request.count', 'HTTP请求总数', 'count', 'COUNTER', 'sum', TRUE),
    ('响应延迟', 'http.request.latency', 'HTTP请求响应延迟', 'ms', 'HISTOGRAM', 'p99', TRUE);

-- 插入测试告警渠道
INSERT INTO sys_alert_channel_v2 (name, channel_type, config, enabled, description)
VALUES 
    ('系统邮件', 'EMAIL', '{"recipients": ["admin@example.com"], "smtp_host": "smtp.example.com"}', TRUE, '系统邮件通知'),
    ('Slack Webhook', 'WEBHOOK', '{"url": "https://hooks.slack.com/services/xxx", "channel": "#alerts"}', TRUE, 'Slack告警群'),
    ('钉钉群', 'DINGTALK', '{"webhook": "https://oapi.dingtalk.com/robot/send?access_token=xxx"}', TRUE, '钉钉告警群');

-- 插入测试告警规则
INSERT INTO sys_alert_rule_v2 (name, alert_key, metric_key, `condition`, threshold, severity, enabled, cooldown_minutes, notification_channel_ids, description)
VALUES 
    ('CPU告警', 'alert.cpu.high', 'system.cpu.usage', 'GT', 80.0, 'P2', TRUE, 5, '[1]', 'CPU使用率高于80%'),
    ('内存告警', 'alert.memory.high', 'system.memory.usage', 'GT', 85.0, 'P2', TRUE, 5, '[1,2]', '内存使用率高于85%'),
    ('磁盘告警', 'alert.disk.high', 'system.disk.usage', 'GT', 90.0, 'P1', TRUE, 10, '[1,2,3]', '磁盘使用率高于90%'),
    ('延迟告警', 'alert.latency.high', 'http.request.latency', 'GT', 1000.0, 'P3', TRUE, 3, '[2]', '响应延迟高于1000ms');
