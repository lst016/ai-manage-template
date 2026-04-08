-- AI 反馈 + 推荐日志 SQL
-- V22.0

-- 推荐日志表
CREATE TABLE IF NOT EXISTS `sys_recommendation_log` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT DEFAULT 0 COMMENT '用户ID',
  `recommend_type` VARCHAR(50) COMMENT '推荐类型: table/query/workflow',
  `recommend_item` VARCHAR(200) COMMENT '推荐项',
  `recommend_reason` VARCHAR(500) COMMENT '推荐原因',
  `clicked` TINYINT(1) DEFAULT 0 COMMENT '是否点击',
  `context_json` TEXT COMMENT '上下文JSON',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_recommend_type` (`recommend_type`),
  INDEX `idx_clicked` (`clicked`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推荐日志表';

-- 添加索引到现有 AI 反馈表
-- ALTER TABLE `sys_ai_feedback` ADD INDEX `idx_rating` (`rating`);
-- ALTER TABLE `sys_ai_feedback` ADD INDEX `idx_table_name` (`table_name`);