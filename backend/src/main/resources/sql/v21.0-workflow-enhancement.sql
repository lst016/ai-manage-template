-- V21.0 Phase 2 Workflow Enhancement SQL
-- Workflow Templates with status
CREATE TABLE IF NOT EXISTS sys_workflow_template (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    definition TEXT,
    category VARCHAR(50),
    isbuiltin BOOLEAN DEFAULT FALSE,
    status VARCHAR(20) DEFAULT 'DRAFT',
    created_by BIGINT,
    created_at DATETIME,
    updated_at DATETIME
);

-- Notification Templates
CREATE TABLE IF NOT EXISTS sys_notification_template (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50),
    subject VARCHAR(200),
    content TEXT,
    variables VARCHAR(1000),
    is_active BOOLEAN DEFAULT TRUE,
    created_by VARCHAR(100),
    created_at DATETIME,
    updated_at DATETIME
);

-- Add retry related fields to workflow_execution
ALTER TABLE sys_workflow_execution 
    ADD COLUMN IF NOT EXISTS retry_count INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS max_retries INT DEFAULT 3,
    ADD COLUMN IF NOT EXISTS parent_execution_id BIGINT;

-- Add parameters field to workflow_execution for manual trigger params
ALTER TABLE sys_workflow_execution 
    ADD COLUMN IF NOT EXISTS input_params TEXT;

-- Add status field to workflow_template if not exists
ALTER TABLE sys_workflow_template 
    ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'DRAFT';

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_workflow_execution_status ON sys_workflow_execution(status);
CREATE INDEX IF NOT EXISTS idx_workflow_execution_parent ON sys_workflow_execution(parent_execution_id);
CREATE INDEX IF NOT EXISTS idx_workflow_template_status ON sys_workflow_template(status);
CREATE INDEX IF NOT EXISTS idx_workflow_template_builtin ON sys_workflow_template(isbuiltin);
