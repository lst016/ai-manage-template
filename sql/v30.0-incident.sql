-- V30.0 事件管理
-- 事件表
CREATE TABLE IF NOT EXISTS sys_incident (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    incident_key VARCHAR(100) NOT NULL UNIQUE COMMENT '事件唯一标识',
    title VARCHAR(200) NOT NULL COMMENT '事件标题',
    description TEXT COMMENT '事件描述',
    severity VARCHAR(10) NOT NULL DEFAULT 'P3' COMMENT '严重级别: P1/P2/P3/P4',
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN' COMMENT '状态: OPEN/INVESTIGATING/RESOLVED/CLOSED',
    priority INT DEFAULT 3 COMMENT '优先级(1最高)',
    incident_type VARCHAR(50) COMMENT '事件类型',
    affected_service VARCHAR(100) COMMENT '受影响服务',
    affected_component VARCHAR(100) COMMENT '受影响组件',
    assigned_to BIGINT COMMENT '指派人',
    assigned_name VARCHAR(100) COMMENT '指派人名称',
    reporter_id BIGINT COMMENT '报告人ID',
    reporter_name VARCHAR(100) COMMENT '报告人名称',
    resolved_at DATETIME COMMENT '解决时间',
    closed_at DATETIME COMMENT '关闭时间',
    duration_minutes INT COMMENT '持续时间(分钟)',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_incident_key (incident_key),
    INDEX idx_severity (severity),
    INDEX idx_status (status),
    INDEX idx_assigned_to (assigned_to),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='事件表';

-- 事件时间线表
CREATE TABLE IF NOT EXISTS sys_incident_timeline (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    incident_id BIGINT NOT NULL COMMENT '事件ID',
    timeline_type VARCHAR(30) NOT NULL COMMENT '类型: comment/status_change/assignment/notification/escalation',
    content TEXT COMMENT '内容',
    old_value VARCHAR(200) COMMENT '旧值',
    new_value VARCHAR(200) COMMENT '新值',
    actor_id BIGINT COMMENT '操作人ID',
    actor_name VARCHAR(100) COMMENT '操作人名称',
    is_internal TINYINT(1) DEFAULT 0 COMMENT '是否内部备注',
    attachments VARCHAR(1000) COMMENT '附件(JSON)',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_incident_id (incident_id),
    INDEX idx_timeline_type (timeline_type),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='事件时间线表';

-- 事件复盘报告表
CREATE TABLE IF NOT EXISTS sys_incident_postmortem (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    incident_id BIGINT NOT NULL UNIQUE COMMENT '事件ID',
    incident_title VARCHAR(200) COMMENT '事件标题',
    summary TEXT COMMENT '事件摘要',
    impact VARCHAR(500) COMMENT '影响范围',
    root_cause TEXT COMMENT '根本原因',
    timeline_detail TEXT COMMENT '详细时间线',
    lessons_learned TEXT COMMENT '经验教训',
    action_items JSON COMMENT '行动项(JSON数组)',
    contributing_factors VARCHAR(500) COMMENT '促成因素',
    detection_method VARCHAR(100) COMMENT '发现方式',
    time_to_detect_minutes INT COMMENT '发现时间(分钟)',
    time_to_resolve_minutes INT COMMENT '解决时间(分钟)',
    status VARCHAR(20) DEFAULT 'DRAFT' COMMENT '状态: DRAFT/IN_REVIEW/APPROVED/PUBLISHED',
    author_id BIGINT COMMENT '作者ID',
    author_name VARCHAR(100) COMMENT '作者名称',
    reviewer_id BIGINT COMMENT '审核人ID',
    reviewed_at DATETIME COMMENT '审核时间',
    published_at DATETIME COMMENT '发布时间',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_incident_id (incident_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='事件复盘报告表';
