-- V32.0 Billing Module SQL
-- Create billing tables for the ai-manage-template project

-- Drop tables if they exist (for clean re-creation)
DROP TABLE IF EXISTS sys_billing_payment;
DROP TABLE IF EXISTS sys_billing_invoice;
DROP TABLE IF EXISTS sys_billing_plan;

-- =====================================================
-- Table: sys_billing_plan
-- Description: Stores billing plan configurations
-- =====================================================
CREATE TABLE sys_billing_plan (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL COMMENT 'Plan name',
    description TEXT COMMENT 'Plan description',
    price DECIMAL(10, 2) NOT NULL COMMENT 'Plan price',
    billing_cycle VARCHAR(20) NOT NULL COMMENT 'Billing cycle: MONTHLY or YEARLY',
    features JSON COMMENT 'JSON array of plan features',
    max_users INT COMMENT 'Maximum users allowed (-1 for unlimited)',
    max_storage BIGINT COMMENT 'Maximum storage in bytes (-1 for unlimited)',
    max_api_calls BIGINT COMMENT 'Maximum API calls (-1 for unlimited)',
    is_active TINYINT(1) DEFAULT 1 COMMENT 'Whether the plan is active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Creation timestamp',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update timestamp',
    INDEX idx_billing_plan_name (name),
    INDEX idx_billing_plan_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Billing plans';

-- =====================================================
-- Table: sys_billing_invoice
-- Description: Stores billing invoices
-- =====================================================
CREATE TABLE sys_billing_invoice (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    invoice_number VARCHAR(50) NOT NULL UNIQUE COMMENT 'Unique invoice number',
    tenant_id BIGINT NOT NULL COMMENT 'Tenant ID this invoice belongs to',
    plan_id BIGINT COMMENT 'Associated billing plan ID',
    amount DECIMAL(10, 2) NOT NULL COMMENT 'Invoice amount before tax',
    tax_amount DECIMAL(10, 2) DEFAULT 0.00 COMMENT 'Tax amount',
    total_amount DECIMAL(10, 2) NOT NULL COMMENT 'Total amount including tax',
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT 'Invoice status: PENDING, PAID, OVERDUE, CANCELLED',
    due_date DATETIME COMMENT 'Invoice due date',
    paid_at DATETIME COMMENT 'Payment timestamp',
    payment_method VARCHAR(20) COMMENT 'Payment method: CARD, BANK_TRANSFER, PAYPAL',
    payment_reference VARCHAR(255) COMMENT 'External payment reference',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Creation timestamp',
    INDEX idx_invoice_tenant (tenant_id),
    INDEX idx_invoice_status (status),
    INDEX idx_invoice_due_date (due_date),
    INDEX idx_invoice_number (invoice_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Billing invoices';

-- =====================================================
-- Table: sys_billing_payment
-- Description: Stores payment records
-- =====================================================
CREATE TABLE sys_billing_payment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    invoice_id BIGINT NOT NULL COMMENT 'Associated invoice ID',
    tenant_id BIGINT NOT NULL COMMENT 'Tenant ID',
    amount DECIMAL(10, 2) NOT NULL COMMENT 'Payment amount',
    payment_method VARCHAR(20) NOT NULL COMMENT 'Payment method: CARD, BANK_TRANSFER, PAYPAL',
    payment_status VARCHAR(20) NOT NULL DEFAULT 'SUCCESS' COMMENT 'Payment status: PENDING, PROCESSING, SUCCESS, FAILED, REFUNDED',
    transaction_id VARCHAR(100) UNIQUE COMMENT 'External transaction ID',
    payment_date DATETIME COMMENT 'Payment date',
    metadata JSON COMMENT 'Additional payment metadata',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Creation timestamp',
    INDEX idx_payment_tenant (tenant_id),
    INDEX idx_payment_invoice (invoice_id),
    INDEX idx_payment_transaction (transaction_id),
    INDEX idx_payment_status (payment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Billing payments';

-- =====================================================
-- Insert sample billing plans
-- =====================================================
INSERT INTO sys_billing_plan (name, description, price, billing_cycle, features, max_users, max_storage, max_api_calls, is_active) VALUES
('Free', 'Free tier with basic features', 0.00, 'MONTHLY', '["Basic features", "5 Users", "1GB Storage", "1000 API calls/month"]', 5, 1073741824, 1000, 1),
('Basic', 'Basic plan for small teams', 29.99, 'MONTHLY', '["All Free features", "20 Users", "10GB Storage", "10000 API calls/month", "Email support"]', 20, 10737418240, 10000, 1),
('Pro', 'Professional plan for growing businesses', 99.99, 'MONTHLY', '["All Basic features", "100 Users", "100GB Storage", "100000 API calls/month", "Priority support", "Advanced analytics"]', 100, 107374182400, 100000, 1),
('Enterprise', 'Enterprise plan with unlimited access', 299.99, 'MONTHLY', '["All Pro features", "Unlimited Users", "1TB Storage", "Unlimited API calls", "24/7 Support", "Custom integrations", "SLA guarantee"]', -1, 1099511627776, -1, 1);
