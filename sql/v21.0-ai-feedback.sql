-- AI反馈表
CREATE TABLE IF NOT EXISTS `sys_ai_feedback` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `ai_task_id` BIGINT COMMENT '关联AI任务ID',
  `feedback_type` VARCHAR(50) COMMENT '反馈类型: THUMBS_UP/THUMBS_DOWN/RATING',
  `rating` INT COMMENT '评分 1-5',
  `comment` TEXT COMMENT '用户评价',
  `query_content` TEXT COMMENT '查询内容',
  `response_content` TEXT COMMENT 'AI回答内容',
  `user_id` BIGINT COMMENT '用户ID',
  `user_name` VARCHAR(100) COMMENT '用户名',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_task_id` (`ai_task_id`),
  INDEX `idx_feedback_type` (`feedback_type`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI反馈表';

-- 插入测试数据
INSERT INTO `sys_ai_feedback` (`ai_task_id`, `feedback_type`, `rating`, `comment`, `query_content`, `response_content`, `user_id`, `user_name`) VALUES
(1, 'THUMBS_UP', 5, '查询结果很准确', '查询北京用户', 'SELECT * FROM users WHERE city=北京', 1, '管理员'),
(2, 'THUMBS_UP', 4, '回答清晰', '统计本月销售', '本月销售额100万', 1, '管理员'),
(3, 'THUMBS_DOWN', 2, '结果不太对', '查询上海订单', 'SELECT * FROM orders', 1, '管理员');
