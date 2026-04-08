-- AI Feedback 表
CREATE TABLE IF NOT EXISTS sys_ai_feedback (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    query_text VARCHAR(2000),
    generated_sql VARCHAR(4000),
    rating INT COMMENT '1=down, 5=up',
    feedback_reason VARCHAR(1000),
    table_name VARCHAR(100),
    execution_time_ms BIGINT,
    result_count INT,
    user_id BIGINT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_table_name (table_name),
    INDEX idx_created_at (created_at),
    INDEX idx_rating (rating)
);

-- 推荐日志表
CREATE TABLE IF NOT EXISTS sys_recommendation_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT DEFAULT 0,
    recommend_type VARCHAR(50) COMMENT 'TABLE, QUERY, WORKFLOW, GUIDANCE',
    recommend_item VARCHAR(500),
    clicked BOOLEAN DEFAULT FALSE,
    context VARCHAR(1000),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_recommend_type (recommend_type),
    INDEX idx_clicked (clicked)
);
