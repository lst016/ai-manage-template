-- V25.0 Phase 4 + Phase 6: Workflow Trigger + Notification Hub
-- Created: 2026-04-09

CREATE TABLE IF NOT EXISTS sys_workflow_trigger (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL COMMENT '触发器名称',
    description VARCHAR(500) COMMENT '描述',
    workflow_id BIGINT NOT NULL COMMENT '关联工作流ID',
    trigger_condition TEXT COMMENT '触发条件JSON',
    is_enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    last_triggered_at DATETIME COMMENT '上次触发时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sys_workflow_trigger_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trigger_id BIGINT NOT NULL COMMENT '触发器ID',
    execution_id BIGINT COMMENT '工作流执行ID',
    triggered_at DATETIME NOT NULL COMMENT '触发时间',
    result VARCHAR(20) NOT NULL COMMENT '结果: SUCCESS/FAILED/SKIPPED',
    error TEXT COMMENT '错误信息'
);

CREATE TABLE IF NOT EXISTS sys_notification_item (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '用户ID',
    title VARCHAR(200) NOT NULL COMMENT '标题',
    content TEXT COMMENT '内容',
    source VARCHAR(20) NOT NULL COMMENT '来源: SYSTEM/EMAIL/WECHAT/DINGTALK',
    priority VARCHAR(20) DEFAULT 'NORMAL' COMMENT '优先级: HIGH/NORMAL/LOW',
    is_read BOOLEAN DEFAULT FALSE COMMENT '是否已读',
    read_at DATETIME COMMENT '阅读时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sys_notification_preference (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '用户ID',
    channel VARCHAR(20) NOT NULL COMMENT '渠道',
    enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    quiet_hours_start VARCHAR(5) COMMENT '免打扰开始 HH:mm',
    quiet_hours_end VARCHAR(5) COMMENT '免打扰结束 HH:mm',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
