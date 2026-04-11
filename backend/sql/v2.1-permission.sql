-- V2.1 权限隔离 - 表/字段级权限配置
-- 创建时间: 2026-04-11

-- 用户表级权限表
CREATE TABLE IF NOT EXISTS sys_user_permission (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL COMMENT '用户ID',
    table_name VARCHAR(100) NOT NULL COMMENT '表名',
    permission_type VARCHAR(20) NOT NULL COMMENT '权限类型: read/write/admin',
    field_name VARCHAR(100) COMMENT '字段名（字段级权限）',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_table_field (user_id, table_name, field_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表权限配置';

-- 角色表级权限表
CREATE TABLE IF NOT EXISTS sys_role_permission_v2 (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    role_id BIGINT NOT NULL COMMENT '角色ID',
    table_name VARCHAR(100) NOT NULL COMMENT '表名',
    permission_type VARCHAR(20) NOT NULL COMMENT '权限类型: read/write/admin',
    field_name VARCHAR(100) COMMENT '字段名',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_role_table (role_id, table_name),
    INDEX idx_role_table_field (role_id, table_name, field_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表权限配置';

-- 插入测试数据
INSERT INTO sys_role_permission_v2 (role_id, table_name, permission_type, field_name) VALUES
(1, 'sys_user', 'read', NULL),
(1, 'sys_user', 'write', NULL),
(1, 'sys_user', 'admin', NULL),
(1, 'sys_user', 'read', 'username'),
(1, 'sys_user', 'write', 'username'),
(1, 'sys_user', 'read', 'email'),
(1, 'sys_user', 'read', 'password'),
(1, 'sys_user', 'write', 'password'),
(2, 'sys_user', 'read', NULL),
(2, 'sys_user', 'read', 'username'),
(2, 'sys_user', 'read', 'email'),
(2, 'sys_user', 'read', 'password');

INSERT INTO sys_user_permission (user_id, table_name, permission_type, field_name) VALUES
(1, 'sys_user', 'admin', NULL),
(1, 'sys_user', 'read', 'password'),
(2, 'sys_user', 'read', NULL);
