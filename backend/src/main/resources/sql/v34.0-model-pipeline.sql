-- V34.0 Model Pipeline Tables
-- 5 tables: sys_model_pipeline, sys_pipeline_node, sys_pipeline_version, sys_pipeline_execution, sys_model_router

CREATE TABLE IF NOT EXISTS sys_model_pipeline (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    config JSON,
    version VARCHAR(50) DEFAULT '1.0.0',
    status VARCHAR(50) DEFAULT 'draft',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_pipeline_node (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    pipeline_id BIGINT NOT NULL,
    node_type VARCHAR(50) NOT NULL,
    model_key VARCHAR(100),
    position_x INT DEFAULT 0,
    position_y INT DEFAULT 0,
    config JSON,
    next_node_ids JSON,
    INDEX idx_pipeline_id (pipeline_id),
    INDEX idx_node_type (node_type),
    FOREIGN KEY (pipeline_id) REFERENCES sys_model_pipeline(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_pipeline_version (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    pipeline_id BIGINT NOT NULL,
    version VARCHAR(50) NOT NULL,
    config_snapshot JSON,
    changelog TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_pipeline_version (pipeline_id, version),
    INDEX idx_pipeline_id (pipeline_id),
    FOREIGN KEY (pipeline_id) REFERENCES sys_model_pipeline(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_pipeline_execution (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    pipeline_id BIGINT NOT NULL,
    version VARCHAR(50),
    status VARCHAR(50) DEFAULT 'pending',
    input_payload JSON,
    output_payload JSON,
    execution_time_ms BIGINT DEFAULT 0,
    error_message TEXT,
    started_at DATETIME,
    completed_at DATETIME,
    INDEX idx_pipeline_id (pipeline_id),
    INDEX idx_status (status),
    INDEX idx_started_at (started_at),
    FOREIGN KEY (pipeline_id) REFERENCES sys_model_pipeline(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_model_router (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    condition_field VARCHAR(100) NOT NULL,
    condition_operator VARCHAR(50) NOT NULL,
    condition_value VARCHAR(255) NOT NULL,
    target_model_key VARCHAR(100) NOT NULL,
    priority INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    INDEX idx_is_active (is_active),
    INDEX idx_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
