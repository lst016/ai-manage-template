-- AI Feedback Table
CREATE TABLE IF NOT EXISTS sys_ai_feedback (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT DEFAULT 0,
    query_text VARCHAR(2000),
    ai_response TEXT,
    rating INT,
    feedback_type VARCHAR(50),
    comment VARCHAR(1000),
    query_params TEXT,
    table_name VARCHAR(100),
    execution_time_ms BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_rating (rating),
    INDEX idx_table_name (table_name),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
