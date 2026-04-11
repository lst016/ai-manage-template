-- A/B Test Tables for ai-manage-template
-- V36.0 Phase 3

-- A/B Experiment table
CREATE TABLE IF NOT EXISTS sys_ab_experiment (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  traffic_split TEXT,
  status VARCHAR(20) DEFAULT 'DRAFT',
  start_date DATE,
  end_date DATE,
  target_metric VARCHAR(100),
  confidence_level DOUBLE DEFAULT 0.95,
  min_sample_size INT,
  created_at DATETIME,
  updated_at DATETIME
);

-- A/B Variant table
CREATE TABLE IF NOT EXISTS sys_ab_variant (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  experiment_id BIGINT NOT NULL,
  name VARCHAR(100) NOT NULL,
  weight INT DEFAULT 50,
  config TEXT,
  is_control TINYINT DEFAULT 0,
  created_at DATETIME
);

-- A/B Result table
CREATE TABLE IF NOT EXISTS sys_ab_result (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  experiment_id BIGINT NOT NULL,
  variant_id BIGINT,
  sample_size INT,
  conversion_rate DOUBLE,
  confidence_level DOUBLE,
  p_value DOUBLE,
  is_significant TINYINT,
  control_conversion_rate DOUBLE,
  recorded_at DATETIME
);

-- A/B Assignment table
CREATE TABLE IF NOT EXISTS sys_ab_assignment (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  experiment_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  variant_id BIGINT NOT NULL,
  assigned_at DATETIME
);

-- Indexes for performance
CREATE INDEX idx_ab_variant_experiment ON sys_ab_variant(experiment_id);
CREATE INDEX idx_ab_result_experiment ON sys_ab_result(experiment_id);
CREATE INDEX idx_ab_assignment_experiment_user ON sys_ab_assignment(experiment_id, user_id);
CREATE INDEX idx_ab_assignment_experiment_variant ON sys_ab_assignment(experiment_id, variant_id);
CREATE INDEX idx_ab_experiment_status ON sys_ab_experiment(status);
