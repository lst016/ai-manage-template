-- V34.0 Knowledge Graph Tables
-- 5 tables: sys_knowledge_graph, sys_kg_entity, sys_kg_relation, sys_kg_property, sys_kg_query_history

CREATE TABLE IF NOT EXISTS sys_knowledge_graph (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    schema_config JSON,
    entity_count INT DEFAULT 0,
    relation_count INT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_kg_entity (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    graph_id BIGINT NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    properties JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_graph_id (graph_id),
    INDEX idx_entity_type (entity_type),
    INDEX idx_name (name),
    FOREIGN KEY (graph_id) REFERENCES sys_knowledge_graph(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_kg_relation (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    graph_id BIGINT NOT NULL,
    source_entity_id BIGINT NOT NULL,
    target_entity_id BIGINT NOT NULL,
    relation_type VARCHAR(100) NOT NULL,
    properties JSON,
    weight DECIMAL(5,3) DEFAULT 1.000,
    INDEX idx_graph_id (graph_id),
    INDEX idx_relation_type (relation_type),
    INDEX idx_source_entity (source_entity_id),
    INDEX idx_target_entity (target_entity_id),
    FOREIGN KEY (graph_id) REFERENCES sys_knowledge_graph(id) ON DELETE CASCADE,
    FOREIGN KEY (source_entity_id) REFERENCES sys_kg_entity(id) ON DELETE CASCADE,
    FOREIGN KEY (target_entity_id) REFERENCES sys_kg_entity(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_kg_property (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    entity_id BIGINT,
    relation_id BIGINT,
    property_key VARCHAR(100) NOT NULL,
    property_value TEXT,
    property_type VARCHAR(50) DEFAULT 'string',
    INDEX idx_entity_id (entity_id),
    INDEX idx_relation_id (relation_id),
    INDEX idx_property_key (property_key),
    FOREIGN KEY (entity_id) REFERENCES sys_kg_entity(id) ON DELETE CASCADE,
    FOREIGN KEY (relation_id) REFERENCES sys_kg_relation(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_kg_query_history (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    graph_id BIGINT NOT NULL,
    query_text TEXT NOT NULL,
    query_type VARCHAR(50) DEFAULT 'cypher',
    result_count INT DEFAULT 0,
    execution_time_ms BIGINT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_graph_id (graph_id),
    INDEX idx_query_type (query_type),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (graph_id) REFERENCES sys_knowledge_graph(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
