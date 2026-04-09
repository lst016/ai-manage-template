-- V25.0 Notification Hub Tables

CREATE TABLE IF NOT EXISTS sys_notification_agg (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT DEFAULT 0 COMMENT '用户ID',
    title VARCHAR(200) NOT NULL COMMENT '通知标题',
    content TEXT COMMENT '通知内容',
    notification_type VARCHAR(50) NOT NULL COMMENT '通知类型',
    priority VARCHAR(20) DEFAULT 'normal' COMMENT '优先级: urgent/high/normal/low',
    source_module VARCHAR(50) COMMENT '来源模块',
    source_id VARCHAR(100) COMMENT '来源记录ID',
    is_read TINYINT(1) DEFAULT 0 COMMENT '是否已读',
    read_at TIMESTAMP NULL COMMENT '已读时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_created (user_id, created_at),
    INDEX idx_user_read (user_id, is_read),
    INDEX idx_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知聚合中心';

CREATE TABLE IF NOT EXISTS sys_notification_item (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL COMMENT '通知标题',
    content TEXT COMMENT '通知内容',
    channel VARCHAR(20) DEFAULT 'system' COMMENT '渠道: system/email/wechat/dingtalk',
    priority VARCHAR(10) DEFAULT 'normal' COMMENT '优先级: high/normal/low',
    status VARCHAR(20) DEFAULT 'pending' COMMENT '状态: pending/sent/failed/deferred/disabled',
    recipient VARCHAR(100) COMMENT '接收人',
    sent_at TIMESTAMP NULL COMMENT '发送时间',
    create_by BIGINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_create_by (create_by),
    INDEX idx_status (status),
    INDEX idx_channel (channel),
    INDEX idx_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知项表';

CREATE TABLE IF NOT EXISTS sys_notification_preference (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '用户ID',
    channel VARCHAR(20) NOT NULL COMMENT '渠道',
    enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    quiet_hours_start VARCHAR(5) COMMENT '免打扰开始',
    quiet_hours_end VARCHAR(5) COMMENT '免打扰结束',
    create_by BIGINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_channel (user_id, channel)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知偏好表';

CREATE TABLE IF NOT EXISTS sys_notification_dnd (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '用户ID',
    start_time TIME NOT NULL COMMENT '免打扰开始时间',
    end_time TIME NOT NULL COMMENT '免打扰结束时间',
    days_of_week VARCHAR(20) DEFAULT '1,2,3,4,5' COMMENT '生效星期',
    is_enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_dnd_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='免打扰设置';
