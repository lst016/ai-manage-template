-- =====================================================
-- v1.0-config.sql - 配置模块初始化脚本
-- 执行方式: docker exec aimanage-mysql mysql -uroot -proot123 aimanage < backend/sql/v1.0-config.sql
-- =====================================================

-- 页面配置表
CREATE TABLE IF NOT EXISTS page_config (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  page_key VARCHAR(50) NOT NULL UNIQUE COMMENT '页面标识',
  page_name VARCHAR(100) COMMENT '页面名称',
  datasource_id BIGINT COMMENT '数据源ID',
  config JSON COMMENT '完整配置JSON',
  config_snapshot LONGTEXT COMMENT '配置快照（JSON，存储历史版本）',
  config_version INT DEFAULT 1 COMMENT '配置版本号（独立计数）',
  version INT DEFAULT 1 COMMENT '版本号',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='页面配置表';

-- 数据源配置表
CREATE TABLE IF NOT EXISTS datasource_config (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  ds_key VARCHAR(50) NOT NULL UNIQUE COMMENT '数据源标识',
  ds_name VARCHAR(100) COMMENT '数据源名称',
  ds_type VARCHAR(20) COMMENT '类型：mysql/postgresql/oracle',
  host VARCHAR(100) COMMENT '主机',
  port INT COMMENT '端口',
  database_name VARCHAR(100) COMMENT '数据库名',
  username VARCHAR(50) COMMENT '用户名',
  password VARCHAR(100) COMMENT '密码',
  connection_info JSON COMMENT '额外连接信息',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据源配置表';

-- 初始化默认数据源（连接 aimanage 自身）
INSERT INTO datasource_config (ds_key, ds_name, ds_type, host, port, database_name, username, password)
VALUES ('default', '默认数据源', 'mysql', 'localhost', 3307, 'aimanage', 'root', 'root123')
ON DUPLICATE KEY UPDATE ds_name = VALUES(ds_name);

-- 表配置表（可选，用于管理哪些表需要配置）
CREATE TABLE IF NOT EXISTS table_config (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  table_name VARCHAR(100) NOT NULL COMMENT '表名',
  table_comment VARCHAR(500) COMMENT '表描述',
  datasource_id BIGINT COMMENT '数据源ID',
  is_enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_table_ds (table_name, datasource_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='表配置表';
