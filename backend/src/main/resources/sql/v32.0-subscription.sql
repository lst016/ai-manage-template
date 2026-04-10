-- V32.0 Subscription Management Tables
-- Updated to match entity definitions

CREATE TABLE IF NOT EXISTS sys_subscription (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT,
    plan_id BIGINT,
    status VARCHAR(20) DEFAULT 'ACTIVE',
    start_date DATETIME,
    end_date DATETIME,
    trial_ends_at DATETIME,
    auto_renew BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_status (status),
    INDEX idx_end_date (end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_subscription_plan (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    billing_plan_id BIGINT,
    name VARCHAR(100),
    description TEXT,
    features JSON,
    limits JSON,
    pricing JSON,
    is_public BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_is_public (is_public),
    INDEX idx_sort_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_tenant_usage (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT,
    plan_id BIGINT,
    period_start DATETIME,
    period_end DATETIME,
    user_count INT,
    storage_used BIGINT,
    api_calls BIGINT,
    cost DOUBLE,
    computed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_period_start (period_start),
    INDEX idx_tenant_period (tenant_id, period_start)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
