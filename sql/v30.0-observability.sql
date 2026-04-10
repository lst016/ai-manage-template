-- V30.0 可观测性中心
-- 指标定义表
CREATE TABLE IF NOT EXISTS sys_metric_definition (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    metric_name VARCHAR(100) NOT NULL COMMENT '指标名称',
    metric_key VARCHAR(100) NOT NULL UNIQUE COMMENT '指标标识',
    description VARCHAR(500) COMMENT '指标描述',
    metric_type VARCHAR(20) NOT NULL COMMENT '指标类型: counter/gauge/histogram/summary',
    unit VARCHAR(20) COMMENT '单位',
    labels VARCHAR(500) COMMENT '标签(JSON)',
    min_value DECIMAL(20,4) COMMENT '最小值',
    max_value DECIMAL(20,4) COMMENT '最大值',
    aggregation_method VARCHAR(20) COMMENT '聚合方式: sum/avg/min/max',
    data_source VARCHAR(100) COMMENT '数据来源',
    query_template VARCHAR(1000) COMMENT '查询模板',
    collection_interval INT DEFAULT 60 COMMENT '采集间隔(秒)',
    retention_days INT DEFAULT 30 COMMENT '保留天数',
    enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_metric_key (metric_key),
    INDEX idx_enabled (enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='指标定义表';

-- 告警规则表
CREATE TABLE IF NOT EXISTS sys_alert_rule (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    rule_name VARCHAR(100) NOT NULL COMMENT '规则名称',
    rule_key VARCHAR(100) NOT NULL UNIQUE COMMENT '规则标识',
    description VARCHAR(500) COMMENT '规则描述',
    metric_key VARCHAR(100) NOT NULL COMMENT '关联指标',
    condition_type VARCHAR(20) NOT NULL COMMENT '条件类型: threshold/anomaly/static',
    operator VARCHAR(10) NOT NULL COMMENT '操作符: >/< />=/<=/==/!=',
    threshold_value DECIMAL(20,4) COMMENT '阈值',
    threshold_min DECIMAL(20,4) COMMENT '阈值最小值',
    threshold_max DECIMAL(20,4) COMMENT '阈值最大值',
    severity VARCHAR(10) NOT NULL DEFAULT 'MEDIUM' COMMENT '严重级别: CRITICAL/HIGH/MEDIUM/LOW',
    evaluation_interval INT DEFAULT 60 COMMENT '评估间隔(秒)',
    consecutive_count INT DEFAULT 1 COMMENT '连续触发次数',
    check_window INT DEFAULT 300 COMMENT '检测窗口(秒)',
    enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    channels VARCHAR(500) COMMENT '告警渠道(JSON数组)',
    labels VARCHAR(500) COMMENT '标签(JSON)',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_metric_key (metric_key),
    INDEX idx_enabled (enabled),
    INDEX idx_severity (severity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警规则表';

-- 告警渠道表
CREATE TABLE IF NOT EXISTS sys_alert_channel (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    channel_name VARCHAR(100) NOT NULL COMMENT '渠道名称',
    channel_type VARCHAR(20) NOT NULL COMMENT '渠道类型: EMAIL/SMS/WEBHOOK/DINGTALK/WEWORK',
    config JSON COMMENT '渠道配置(JSON)',
    enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    is_default TINYINT(1) DEFAULT 0 COMMENT '是否默认渠道',
    description VARCHAR(500) COMMENT '描述',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_channel_type (channel_type),
    INDEX idx_enabled (enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警渠道表';

-- 告警事件表
CREATE TABLE IF NOT EXISTS sys_alert_event (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_key VARCHAR(100) NOT NULL COMMENT '事件唯一标识',
    rule_id BIGINT COMMENT '关联规则ID',
    rule_name VARCHAR(100) COMMENT '规则名称',
    metric_key VARCHAR(100) COMMENT '指标标识',
    alert_name VARCHAR(100) COMMENT '告警名称',
    severity VARCHAR(10) NOT NULL COMMENT '严重级别',
    status VARCHAR(20) NOT NULL DEFAULT 'FIRING' COMMENT '状态: FIRING/ACKNOWLEDGED/RESOLVED',
    current_value DECIMAL(20,4) COMMENT '当前值',
    threshold_value DECIMAL(20,4) COMMENT '阈值',
    message TEXT COMMENT '告警消息',
    labels VARCHAR(500) COMMENT '标签(JSON)',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    resolved_by BIGINT COMMENT '处理人',
    resolved_at DATETIME COMMENT '解决时间',
    acknowledged_at DATETIME COMMENT '确认时间',
    acknowledged_by BIGINT COMMENT '确认人',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_rule_id (rule_id),
    INDEX idx_status (status),
    INDEX idx_severity (severity),
    INDEX idx_created_at (created_at),
    INDEX idx_event_key (event_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警事件表';

-- 告警订阅表
CREATE TABLE IF NOT EXISTS sys_alert_subscription (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    subscription_name VARCHAR(100) NOT NULL COMMENT '订阅名称',
    subscriber_id BIGINT NOT NULL COMMENT '订阅人ID',
    subscriber_name VARCHAR(100) COMMENT '订阅人名称',
    subscriber_email VARCHAR(200) COMMENT '订阅人邮箱',
    subscription_type VARCHAR(20) NOT NULL COMMENT '订阅类型: metric/rule/incident',
    target_id BIGINT COMMENT '目标ID(指标/规则/事件)',
    target_key VARCHAR(100) COMMENT '目标标识',
    notification_channels VARCHAR(500) COMMENT '通知渠道(JSON)',
    severity_filter VARCHAR(100) COMMENT '严重级别过滤',
    labels_filter VARCHAR(500) COMMENT '标签过滤',
    enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_subscriber_id (subscriber_id),
    INDEX idx_subscription_type (subscription_type),
    INDEX idx_target_id (target_id),
    INDEX idx_enabled (enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警订阅表';
