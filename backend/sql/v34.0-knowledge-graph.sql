-- V34.0 知识图谱 + 模型编排
-- 创建日期: 2026-04-11

-- ============================================================
-- 知识图谱表
-- ============================================================

CREATE TABLE IF NOT EXISTS sys_knowledge_graph (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  schema_config JSON,
  entity_count INT DEFAULT 0,
  relation_count INT DEFAULT 0,
  status VARCHAR(20) DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sys_kg_entity (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  graph_id BIGINT NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  name VARCHAR(200) NOT NULL,
  properties JSON,
  embedding JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (graph_id) REFERENCES sys_knowledge_graph(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sys_kg_relation (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  graph_id BIGINT NOT NULL,
  source_entity_id BIGINT NOT NULL,
  target_entity_id BIGINT NOT NULL,
  relation_type VARCHAR(50) NOT NULL,
  properties JSON,
  weight DOUBLE DEFAULT 1.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (graph_id) REFERENCES sys_knowledge_graph(id) ON DELETE CASCADE,
  FOREIGN KEY (source_entity_id) REFERENCES sys_kg_entity(id) ON DELETE CASCADE,
  FOREIGN KEY (target_entity_id) REFERENCES sys_kg_entity(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sys_kg_property (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  entity_id BIGINT,
  relation_id BIGINT,
  property_key VARCHAR(100) NOT NULL,
  property_value TEXT,
  property_type VARCHAR(20) DEFAULT 'STRING',
  FOREIGN KEY (entity_id) REFERENCES sys_kg_entity(id) ON DELETE CASCADE,
  FOREIGN KEY (relation_id) REFERENCES sys_kg_relation(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sys_kg_query_history (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  graph_id BIGINT NOT NULL,
  query_text TEXT NOT NULL,
  query_type VARCHAR(20),
  result_count INT,
  execution_time_ms INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (graph_id) REFERENCES sys_knowledge_graph(id) ON DELETE CASCADE
);

-- ============================================================
-- 模型编排表
-- ============================================================

CREATE TABLE IF NOT EXISTS sys_model_pipeline (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  config JSON,
  version INT DEFAULT 1,
  status VARCHAR(20) DEFAULT 'DRAFT',
  created_by BIGINT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sys_pipeline_node (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  pipeline_id BIGINT NOT NULL,
  node_type VARCHAR(30) NOT NULL,
  model_key VARCHAR(100),
  position_x INT DEFAULT 0,
  position_y INT DEFAULT 0,
  config JSON,
  next_node_ids JSON,
  FOREIGN KEY (pipeline_id) REFERENCES sys_model_pipeline(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sys_pipeline_version (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  pipeline_id BIGINT NOT NULL,
  version INT NOT NULL,
  config_snapshot JSON,
  changelog TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (pipeline_id) REFERENCES sys_model_pipeline(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sys_pipeline_execution (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  pipeline_id BIGINT NOT NULL,
  version INT NOT NULL,
  status VARCHAR(20) DEFAULT 'RUNNING',
  input_payload JSON,
  output_payload JSON,
  execution_time_ms INT,
  error_message TEXT,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  FOREIGN KEY (pipeline_id) REFERENCES sys_model_pipeline(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sys_model_router (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  condition_field VARCHAR(100),
  condition_operator VARCHAR(20),
  condition_value VARCHAR(200),
  target_model_key VARCHAR(100),
  priority INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 种子数据
-- ============================================================

INSERT INTO sys_knowledge_graph (name, description, entity_count, relation_count, status) VALUES
('企业知识图谱', '企业内部知识关系网络', 0, 0, 'ACTIVE');

INSERT INTO sys_model_pipeline (name, description, status) VALUES
('默认模型流水线', '默认的模型编排流水线', 'DRAFT');

INSERT INTO sys_model_router (name, condition_field, condition_operator, condition_value, target_model_key, priority, is_active) VALUES
('默认路由', 'query_length', 'GT', '100', 'gpt-4', 0, TRUE);
