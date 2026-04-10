-- V30.0 Feature Flag
-- 功能开关表
CREATE TABLE IF NOT EXISTS sys_feature_flag (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    flag_key VARCHAR(100) NOT NULL UNIQUE COMMENT '开关标识',
    flag_name VARCHAR(100) NOT NULL COMMENT '开关名称',
    description VARCHAR(500) COMMENT '开关描述',
    flag_type VARCHAR(20) NOT NULL DEFAULT 'BOOLEAN' COMMENT '开关类型: BOOLEAN/PERCENTAGE/USER_LIST/IP_LIST',
    default_value VARCHAR(50) DEFAULT 'false' COMMENT '默认值',
    enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    rollout_percentage INT DEFAULT 0 COMMENT '灰度百分比(0-100)',
    environment VARCHAR(20) DEFAULT 'PRODUCTION' COMMENT '环境',
    tags VARCHAR(500) COMMENT '标签(JSON)',
    metadata VARCHAR(1000) COMMENT '元数据(JSON)',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_flag_key (flag_key),
    INDEX idx_enabled (enabled),
    INDEX idx_environment (environment)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='功能开关表';

-- 开关目标规则表
CREATE TABLE IF NOT EXISTS sys_flag_target (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    flag_id BIGINT NOT NULL COMMENT '开关ID',
    target_type VARCHAR(20) NOT NULL COMMENT '目标类型: USER/USER_GROUP/IP/Percentage',
    target_key VARCHAR(200) COMMENT '目标标识',
    target_value VARCHAR(100) COMMENT '目标值',
    rollout_order INT DEFAULT 0 COMMENT '优先级顺序',
    description VARCHAR(200) COMMENT '描述',
    enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_flag_id (flag_id),
    INDEX idx_target_type (target_type),
    INDEX idx_enabled (enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='开关目标规则表';

-- 开关指标表
CREATE TABLE IF NOT EXISTS sys_flag_metrics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    flag_key VARCHAR(100) NOT NULL COMMENT '开关标识',
    user_id VARCHAR(100) COMMENT '用户ID',
    session_id VARCHAR(100) COMMENT '会话ID',
    exposure_value VARCHAR(100) COMMENT '曝光值',
    conversion_value VARCHAR(100) COMMENT '转化值',
    variant VARCHAR(50) COMMENT '变体版本',
    exposure_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '曝光时间',
    conversion_time DATETIME COMMENT '转化时间',
    metadata VARCHAR(500) COMMENT '附加数据(JSON)',
    INDEX idx_flag_key (flag_key),
    INDEX idx_exposure_time (exposure_time),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='开关指标表';
