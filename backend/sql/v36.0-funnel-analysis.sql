-- V36.0 Funnel Analysis Tables

CREATE TABLE sys_funnel (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  steps TEXT,
  filter_config TEXT,
  status VARCHAR(20) DEFAULT 'ACTIVE',
  created_by BIGINT,
  created_at DATETIME,
  updated_at DATETIME
);

CREATE TABLE sys_funnel_step (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  funnel_id BIGINT NOT NULL,
  name VARCHAR(200) NOT NULL,
  event_name VARCHAR(200),
  conditions TEXT,
  order_num INT,
  created_at DATETIME
);

CREATE TABLE sys_funnel_result (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  funnel_id BIGINT NOT NULL,
  date DATE,
  step_id BIGINT,
  step_name VARCHAR(200),
  user_count BIGINT,
  conversion_rate DOUBLE,
  dropped_users BIGINT,
  created_at DATETIME
);

CREATE TABLE sys_retention_cohort (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  cohort_date DATE NOT NULL,
  period VARCHAR(20) NOT NULL,
  cohort_size BIGINT,
  retained_users BIGINT,
  retention_rate DOUBLE,
  created_at DATETIME
);
