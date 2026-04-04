-- AI Manage Template 数据库初始化脚本

-- 用户表
CREATE TABLE IF NOT EXISTS sys_user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '用户ID',
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    email VARCHAR(100) COMMENT '邮箱',
    phone VARCHAR(20) COMMENT '手机号',
    nickname VARCHAR(50) COMMENT '昵称',
    avatar VARCHAR(255) COMMENT '头像URL',
    status INT DEFAULT 1 COMMENT '状态：0-禁用，1-正常',
    role_id BIGINT COMMENT '角色ID',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    create_by BIGINT COMMENT '创建人',
    update_by BIGINT COMMENT '更新人',
    deleted INT DEFAULT 0 COMMENT '删除标记：0-未删除，1-已删除',
    INDEX idx_username (username),
    INDEX idx_status (status),
    INDEX idx_create_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 用户详情表
CREATE TABLE IF NOT EXISTS sys_user_profile (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    description TEXT COMMENT '描述/简介',
    extend1 VARCHAR(255) COMMENT '扩展字段1',
    extend2 VARCHAR(255) COMMENT '扩展字段2',
    extend3 VARCHAR(255) COMMENT '扩展字段3',
    extend4 VARCHAR(255) COMMENT '扩展字段4',
    extend5 VARCHAR(255) COMMENT '扩展字段5',
    extend6 VARCHAR(255) COMMENT '扩展字段6',
    extend7 VARCHAR(255) COMMENT '扩展字段7',
    extend8 VARCHAR(255) COMMENT '扩展字段8',
    extend9 VARCHAR(255) COMMENT '扩展字段9',
    extend10 VARCHAR(255) COMMENT '扩展字段10',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户详情表';

-- 插入测试数据
INSERT INTO sys_user (username, password, email, phone, nickname, status, role_id) VALUES
('admin', '$2a$10$X/5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y', 'admin@example.com', '13800138000', '管理员', 1, 1),
('test', '$2a$10$X/5Y5Y5Y5Y5Y5Y5Y5Y5Y', 'test@example.com', '13800138001', '测试用户', 1, 2),
('zhangsan', '$2a$10$X/5Y5Y5Y5Y5Y5Y5Y5Y5Y', 'zhangsan@example.com', '13800138002', '张三', 1, 2),
('lisi', '$2a$10$X/5Y5Y5Y5Y5Y5Y5Y5Y5Y', 'lisi@example.com', '13800138003', '李四', 1, 2),
('wangwu', '$2a$10$X/5Y5Y5Y5Y5Y5Y5Y5Y5Y', 'wangwu@example.com', '13800138004', '王五', 0, 2);

INSERT INTO sys_user_profile (user_id, description, extend1, extend2, extend3, extend4, extend5) VALUES
(1, '系统管理员，负责系统日常运维', '部门：技术部', '岗位：系统管理员', '入职时间：2024-01-01', '上级：张总', '紧急联系人：李明'),
(2, '测试工程师，负责功能测试和回归测试', '部门：测试部', '岗位：测试工程师', '入职时间：2024-02-01', '上级：王经理', '紧急联系人：王五'),
(3, '后端开发工程师', '部门：研发部', '岗位：Java开发', '入职时间：2024-03-01', '上级：李经理', '紧急联系人：张三妻'),
(4, '前端开发工程师', '部门：研发部', '岗位：前端开发', '入职时间：2024-04-01', '上级：李经理', '紧急联系人：李四妻'),
(5, '产品经理', '部门：产品部', '岗位：产品经理', '入职时间：2024-05-01', '上级：刘总', '紧急联系人：王六');
