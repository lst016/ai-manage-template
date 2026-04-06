-- V6.0 运维中心表结构

-- 定时任务表
CREATE TABLE IF NOT EXISTS scheduled_job (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    job_name VARCHAR(100) NOT NULL COMMENT '任务名称',
    job_group VARCHAR(100) COMMENT '任务分组',
    cron_expression VARCHAR(50) COMMENT 'CRON表达式',
    target_class VARCHAR(255) COMMENT '目标类',
    target_method VARCHAR(100) COMMENT '目标方法',
    status TINYINT DEFAULT 1 COMMENT '状态:0禁用1启用',
    description VARCHAR(500) COMMENT '描述',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 通知表
CREATE TABLE IF NOT EXISTS sys_notification (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT COMMENT '接收用户',
    title VARCHAR(200) NOT NULL COMMENT '标题',
    content TEXT COMMENT '内容',
    type VARCHAR(20) DEFAULT 'info' COMMENT '类型:info/warning/error',
    is_read TINYINT DEFAULT 0 COMMENT '是否已读',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
);

-- 导出任务表
CREATE TABLE IF NOT EXISTS export_task (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    task_name VARCHAR(200) NOT NULL COMMENT '任务名称',
    file_type VARCHAR(20) DEFAULT 'xlsx' COMMENT '文件类型',
    table_name VARCHAR(100) COMMENT '源表名',
    filter_conditions TEXT COMMENT '筛选条件JSON',
    file_path VARCHAR(500) COMMENT '文件路径',
    status VARCHAR(20) DEFAULT 'pending' COMMENT '状态',
    total_rows INT DEFAULT 0 COMMENT '总行数',
    exported_rows INT DEFAULT 0 COMMENT '已导出行数',
    error_message VARCHAR(500) COMMENT '错误信息',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    expire_at TIMESTAMP NULL COMMENT '过期时间',
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);
