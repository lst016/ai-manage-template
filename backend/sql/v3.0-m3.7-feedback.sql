-- AI 配置反馈表
-- 用于收集用户对 AI 生成配置的反馈，优化提示词质量和模型效果
CREATE TABLE IF NOT EXISTS config_feedback (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    page_key VARCHAR(100) COMMENT '页面配置 key',
    user_id VARCHAR(100) COMMENT '用户 ID（可选）',
    feedback_type VARCHAR(20) COMMENT '反馈类型：accept(直接使用) | modify(修改后使用) | reject(不满意)',
    rating INT COMMENT '评分 1-5',
    ai_config_snapshot TEXT COMMENT 'AI 生成的配置快照（JSON）',
    final_config_snapshot TEXT COMMENT '用户最终使用的配置（JSON）',
    modifications TEXT COMMENT '用户修改内容（JSON，包含 added/removed/modified 字段）',
    feedback_time DATETIME COMMENT '反馈时间',
    template_id VARCHAR(50) COMMENT '模板 ID',
    comment TEXT COMMENT '用户留言',
    INDEX idx_page_key (page_key),
    INDEX idx_template_id (template_id),
    INDEX idx_user_id (user_id),
    INDEX idx_feedback_time (feedback_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI 配置反馈表';
