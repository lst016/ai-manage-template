-- Notification Template Table
CREATE TABLE IF NOT EXISTS sys_notification_template (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50),
    subject VARCHAR(200),
    content TEXT,
    variables VARCHAR(1000),
    is_active BOOLEAN DEFAULT TRUE,
    created_by VARCHAR(100),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_type (type),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Notification Channel Table
CREATE TABLE IF NOT EXISTS sys_notification_channel (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50),
    config TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    is_default BOOLEAN DEFAULT FALSE,
    created_by VARCHAR(100),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_type (type),
    INDEX idx_is_active (is_active),
    INDEX idx_is_default (is_default)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default template
INSERT INTO sys_notification_template (name, type, subject, content, variables, is_active) VALUES
('AI查询完成通知', 'EMAIL', 'AI查询结果通知', '您的AI查询已完成。结果：{{result}}', '["result"]', true),
('工作流执行通知', 'DINGTALK', '工作流 {{workflowName}} 执行{{status}}', '工作流 {{workflowName}} 已执行完成，状态：{{status}}', '["workflowName","status"]', true);
