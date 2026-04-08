-- AI 反馈表
CREATE TABLE IF NOT EXISTS sys_ai_feedback (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    query_text VARCHAR(1000) NOT NULL COMMENT '查询文本',
    generated_sql TEXT COMMENT '生成的SQL',
    rating INT COMMENT '评分 1-5',
    feedback_type VARCHAR(20) COMMENT 'thumbs_up/thumbs_down/comment',
    feedback_reason VARCHAR(500) COMMENT '反馈理由',
    table_name VARCHAR(100) COMMENT '查询的表名',
    execution_time_ms INT COMMENT '执行时间ms',
    result_count INT COMMENT '结果条数',
    user_id BIGINT DEFAULT 0 COMMENT '用户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_table_name (table_name),
    INDEX idx_created_at (created_at),
    INDEX idx_rating (rating)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI反馈记录';

-- AI 查询日志表
CREATE TABLE IF NOT EXISTS sys_ai_query_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    query_text VARCHAR(1000) NOT NULL COMMENT '查询文本',
    generated_sql TEXT COMMENT '生成的SQL',
    table_name VARCHAR(100) COMMENT '查询的表名',
    execution_time_ms INT COMMENT '执行时间ms',
    result_count INT COMMENT '结果条数',
    error_message VARCHAR(500) COMMENT '错误信息',
    user_id BIGINT DEFAULT 0 COMMENT '用户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_table_name (table_name),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI查询日志';

-- 用户推荐记录表
CREATE TABLE IF NOT EXISTS sys_user_recommendation (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT DEFAULT 0 COMMENT '用户ID',
    recommend_type VARCHAR(50) COMMENT '类型: frequently_used_table/recent_query/workflow/similar_query',
    recommend_item VARCHAR(200) COMMENT '推荐项ID或名称',
    recommend_reason VARCHAR(500) COMMENT '推荐理由',
    clicked BOOLEAN DEFAULT FALSE COMMENT '是否点击',
    context_json TEXT COMMENT '上下文JSON',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_recommend_type (recommend_type),
    INDEX idx_clicked (clicked)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户推荐记录';
