-- V30.0 运维增强
-- 命令审计表
CREATE TABLE IF NOT EXISTS sys_command_audit (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(100) COMMENT '会话ID',
    user_id BIGINT COMMENT '用户ID',
    user_name VARCHAR(100) COMMENT '用户名',
    command_type VARCHAR(50) NOT NULL COMMENT '命令类型: SQL/SHELL/API/CONFIG',
    command_text TEXT NOT NULL COMMENT '命令内容',
    command_hash VARCHAR(64) COMMENT '命令HASH',
    target_resource VARCHAR(200) COMMENT '目标资源',
    execution_time_ms INT COMMENT '执行时间(毫秒)',
    result_status VARCHAR(20) COMMENT '结果状态: SUCCESS/FAILED/TIMEOUT',
    result_summary VARCHAR(500) COMMENT '结果摘要',
    client_ip VARCHAR(50) COMMENT '客户端IP',
    user_agent VARCHAR(500) COMMENT 'User-Agent',
    metadata VARCHAR(1000) COMMENT '附加数据(JSON)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_session_id (session_id),
    INDEX idx_user_id (user_id),
    INDEX idx_command_type (command_type),
    INDEX idx_created_at (created_at),
    INDEX idx_result_status (result_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='命令审计表';

-- 用户会话表
CREATE TABLE IF NOT EXISTS sys_user_session (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_key VARCHAR(100) NOT NULL UNIQUE COMMENT '会话Key',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    user_name VARCHAR(100) COMMENT '用户名',
    device_type VARCHAR(20) COMMENT '设备类型: DESKTOP/MOBILE/TABLET',
    browser VARCHAR(100) COMMENT '浏览器',
    os VARCHAR(50) COMMENT '操作系统',
    client_ip VARCHAR(50) COMMENT '客户端IP',
    location VARCHAR(200) COMMENT '登录地点',
    login_at DATETIME NOT NULL COMMENT '登录时间',
    last_active_at DATETIME COMMENT '最后活跃时间',
    expires_at DATETIME COMMENT '过期时间',
    max_duration_hours INT DEFAULT 8 COMMENT '最大时长(小时)',
    is_active TINYINT(1) DEFAULT 1 COMMENT '是否有效',
    force_logout TINYINT(1) DEFAULT 0 COMMENT '是否被强制登出',
    force_logout_reason VARCHAR(200) COMMENT '强制登出原因',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_session_key (session_key),
    INDEX idx_user_id (user_id),
    INDEX idx_is_active (is_active),
    INDEX idx_login_at (login_at),
    INDEX idx_last_active_at (last_active_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户会话表';

-- API变更日志表
CREATE TABLE IF NOT EXISTS sys_api_change_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    api_path VARCHAR(200) NOT NULL COMMENT 'API路径',
    api_method VARCHAR(10) COMMENT 'HTTP方法',
    api_version VARCHAR(20) COMMENT 'API版本',
    change_type VARCHAR(20) NOT NULL COMMENT '变更类型: ADD/MODIFY/DEPRECATE/REMOVE',
    change_summary VARCHAR(500) COMMENT '变更摘要',
    old_schema TEXT COMMENT '旧Schema',
    new_schema TEXT COMMENT '新Schema',
    field_changes JSON COMMENT '字段变更(JSON)',
    breaking_change TINYINT(1) DEFAULT 0 COMMENT '是否破坏性变更',
    deprecation_date DATE COMMENT '废弃日期',
    sunset_date DATE COMMENT '停用日期',
    change_reason VARCHAR(500) COMMENT '变更原因',
    changed_by VARCHAR(100) COMMENT '变更人',
    changelog_url VARCHAR(500) COMMENT '变更文档URL',
    affected_clients VARCHAR(500) COMMENT '受影响的客户端',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_api_path (api_path),
    INDEX idx_change_type (change_type),
    INDEX idx_created_at (created_at),
    INDEX idx_api_version (api_version)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API变更日志表';
