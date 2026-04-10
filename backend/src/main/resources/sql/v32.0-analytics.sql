-- V32.0 Advanced Analytics Tables (Updated)
DROP TABLE IF EXISTS sys_anomaly_event;
DROP TABLE IF EXISTS sys_prediction_model;
DROP TABLE IF EXISTS sys_prediction_result;

-- 异常事件表
CREATE TABLE sys_anomaly_event (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT,
    metric_type VARCHAR(100),
    metric_value DOUBLE,
    threshold DOUBLE,
    anomaly_score DOUBLE,
    detected_at DATETIME,
    severity VARCHAR(20) COMMENT 'HIGH/MEDIUM/LOW',
    description VARCHAR(500),
    metadata JSON,
    resolved_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_tenant_detected (tenant_id, detected_at),
    INDEX idx_severity (severity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='异常事件表';

-- 预测模型表
CREATE TABLE sys_prediction_model (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    model_type VARCHAR(50),
    model_name VARCHAR(100),
    description VARCHAR(500),
    version VARCHAR(20),
    status VARCHAR(20) COMMENT 'TRAINING/READY/DEPLOYED/DEPRECATED',
    config JSON,
    accuracy DOUBLE,
    trained_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_model_type (model_type),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预测模型表';

-- 预测结果表
CREATE TABLE sys_prediction_result (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    model_id BIGINT,
    entity_type VARCHAR(50),
    entity_id VARCHAR(100),
    prediction_type VARCHAR(50),
    predicted_value DOUBLE,
    confidence DOUBLE,
    prediction_date DATETIME,
    actual_value DOUBLE,
    error DOUBLE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_model_id (model_id),
    INDEX idx_entity (entity_type, entity_id),
    FOREIGN KEY (model_id) REFERENCES sys_prediction_model(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预测结果表';
