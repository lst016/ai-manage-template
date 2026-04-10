-- V34.0 Multi-Agent Team Tables
-- Created: 2026-04-11

CREATE TABLE IF NOT EXISTS sys_agent_team (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    orchestration_mode VARCHAR(20) DEFAULT 'SEQUENTIAL',
    status VARCHAR(20) DEFAULT 'DRAFT',
    created_by BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_agent_team_member (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    team_id BIGINT NOT NULL,
    agent_id BIGINT NOT NULL,
    role VARCHAR(50) DEFAULT 'MEMBER',
    execution_order INT DEFAULT 0,
    agent_name VARCHAR(200),
    FOREIGN KEY (team_id) REFERENCES sys_agent_team(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sys_agent_team_execution (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    team_id BIGINT NOT NULL,
    status VARCHAR(20) DEFAULT 'RUNNING',
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    result TEXT,
    error_message TEXT,
    triggered_by BIGINT,
    context TEXT DEFAULT '{}',
    FOREIGN KEY (team_id) REFERENCES sys_agent_team(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed data: sample team
INSERT INTO sys_agent_team (name, description, orchestration_mode, status) 
VALUES ('Sample Analytics Team', 'A team of agents for data analysis workflow', 'SEQUENTIAL', 'ACTIVE');
