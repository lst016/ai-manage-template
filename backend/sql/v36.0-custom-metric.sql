-- V36.0 Custom Metrics System
-- Created: 2026-04-11

CREATE TABLE IF NOT EXISTS sys_custom_metric (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  formula TEXT,
  metric_type VARCHAR(50),
  refresh_interval INT DEFAULT 3600,
  status VARCHAR(20) DEFAULT 'ACTIVE',
  last_computed_at DATETIME,
  created_at DATETIME,
  updated_at DATETIME
);

CREATE TABLE IF NOT EXISTS sys_metric_computation (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  metric_id BIGINT NOT NULL,
  value DOUBLE,
  computed_at DATETIME,
  dimensions TEXT
);

CREATE TABLE IF NOT EXISTS sys_metric_value (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  metric_id BIGINT NOT NULL,
  timestamp DATETIME,
  value DOUBLE,
  dimension VARCHAR(100)
);
