-- =====================================================
-- V19.0 仪表盘模块建表SQL
-- 创建时间: 2026-04-07
-- =====================================================

-- 仪表盘表
CREATE TABLE IF NOT EXISTS sys_dashboard (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '仪表盘名称',
    description VARCHAR(500) COMMENT '描述',
    layout_config LONGTEXT COMMENT '拖拽布局配置(JSON)',
    datasource_id BIGINT COMMENT '默认数据源ID',
    created_by BIGINT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='仪表盘表';

-- 仪表盘卡片表
CREATE TABLE IF NOT EXISTS sys_dashboard_card (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    dashboard_id BIGINT NOT NULL,
    card_type VARCHAR(50) NOT NULL COMMENT 'chart/metric/table',
    title VARCHAR(200) COMMENT '卡片标题',
    chart_config LONGTEXT COMMENT '图表配置(JSON)',
    query_config LONGTEXT COMMENT '查询配置(JSON)',
    position_x INT DEFAULT 0,
    position_y INT DEFAULT 0,
    width INT DEFAULT 12,
    height INT DEFAULT 4,
    sort_order INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    FOREIGN KEY (dashboard_id) REFERENCES sys_dashboard(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='仪表盘卡片表';

-- 数据源表
CREATE TABLE IF NOT EXISTS sys_data_source (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '数据源名称',
    type VARCHAR(50) NOT NULL COMMENT 'mysql/postgresql/api',
    config LONGTEXT COMMENT '连接配置(JSON)',
    created_by BIGINT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据源表';
