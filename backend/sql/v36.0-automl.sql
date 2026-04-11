-- V36.0 AutoML Module
CREATE TABLE sys_ml_training_job (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  model_type VARCHAR(50),
  dataset TEXT,
  status VARCHAR(20) DEFAULT 'PENDING',
  metrics TEXT,
  algorithm VARCHAR(100),
  created_at DATETIME,
  updated_at DATETIME
);

CREATE TABLE sys_ml_model (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  job_id BIGINT,
  model_type VARCHAR(50),
  version VARCHAR(20),
  artifact_path TEXT,
  metrics TEXT,
  status VARCHAR(20) DEFAULT 'ACTIVE',
  description TEXT,
  created_at DATETIME
);

CREATE TABLE sys_ml_dataset (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  schema TEXT,
  data_path TEXT,
  row_count BIGINT,
  created_at DATETIME
);

CREATE TABLE sys_ml_evaluation (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  job_id BIGINT,
  model_id BIGINT,
  accuracy DOUBLE,
  precision_val DOUBLE,
  recall DOUBLE,
  f1 DOUBLE,
  auc DOUBLE,
  rmse DOUBLE,
  confusion_matrix TEXT,
  created_at DATETIME
);
