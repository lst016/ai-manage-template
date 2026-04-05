-- V4.0 多租户隔离 + RBAC 权限体系
-- 执行顺序: 先租户 -> 再角色 -> 再权限

-- =============================================
-- 1. 租户表
-- =============================================
CREATE TABLE IF NOT EXISTS sys_tenant (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '租户ID',
    tenant_code VARCHAR(50) NOT NULL UNIQUE COMMENT '租户编码',
    tenant_name VARCHAR(100) NOT NULL COMMENT '租户名称',
    tenant_type INT DEFAULT 1 COMMENT '租户类型：1-自建，2-SaaS',
    status INT DEFAULT 1 COMMENT '状态：0-禁用，1-正常',
    logo VARCHAR(255) COMMENT '租户Logo',
    contact_user VARCHAR(50) COMMENT '联系人',
    contact_phone VARCHAR(20) COMMENT '联系电话',
    contact_email VARCHAR(100) COMMENT '联系邮箱',
    expire_time DATETIME COMMENT '到期时间',
    max_users INT DEFAULT 100 COMMENT '最大用户数',
    data_quota BIGINT COMMENT '数据配额(字节)',
    settings JSON COMMENT '租户配置JSON',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    create_by BIGINT COMMENT '创建人',
    update_by BIGINT COMMENT '更新人',
    deleted INT DEFAULT 0 COMMENT '删除标记',
    INDEX idx_tenant_code (tenant_code),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='租户表';

-- =============================================
-- 2. 角色表
-- =============================================
CREATE TABLE IF NOT EXISTS sys_role (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '角色ID',
    role_code VARCHAR(50) NOT NULL COMMENT '角色编码',
    role_name VARCHAR(50) NOT NULL COMMENT '角色名称',
    tenant_id BIGINT COMMENT '所属租户(NULL表示系统级)',
    role_type INT DEFAULT 1 COMMENT '角色类型：1-系统角色，2-租户角色',
    status INT DEFAULT 1 COMMENT '状态：0-禁用，1-正常',
    role_sort INT DEFAULT 0 COMMENT '排序号',
    data_scope INT DEFAULT 1 COMMENT '数据范围：1-全部，2-本部门，3-仅本人',
    dept_id BIGINT COMMENT '部门ID(数据范围=2时使用)',
    menu_ids VARCHAR(500) COMMENT '菜单权限(JSON数组)',
    description VARCHAR(255) COMMENT '描述',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    create_by BIGINT COMMENT '创建人',
    update_by BIGINT COMMENT '更新人',
    deleted INT DEFAULT 0 COMMENT '删除标记',
    UNIQUE KEY uk_role_code_tenant (role_code, tenant_id),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- =============================================
-- 3. 用户-角色关联表
-- =============================================
CREATE TABLE IF NOT EXISTS sys_user_role (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    role_id BIGINT NOT NULL COMMENT '角色ID',
    tenant_id BIGINT COMMENT '租户ID(冗余字段，查询加速)',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    create_by BIGINT COMMENT '创建人',
    UNIQUE KEY uk_user_role (user_id, role_id),
    INDEX idx_user_id (user_id),
    INDEX idx_role_id (role_id),
    INDEX idx_tenant_id (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户-角色关联表';

-- =============================================
-- 4. 权限表(菜单权限)
-- =============================================
CREATE TABLE IF NOT EXISTS sys_permission (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '权限ID',
    permission_code VARCHAR(100) NOT NULL UNIQUE COMMENT '权限编码',
    permission_name VARCHAR(50) NOT NULL COMMENT '权限名称',
    parent_id BIGINT DEFAULT 0 COMMENT '父权限ID',
    permission_type INT DEFAULT 1 COMMENT '类型：1-菜单，2-按钮，3-API',
    path VARCHAR(255) COMMENT '路由路径',
    component VARCHAR(255) COMMENT '组件路径',
    icon VARCHAR(50) COMMENT '图标',
    menu_sort INT DEFAULT 0 COMMENT '排序号',
    is_visible INT DEFAULT 1 COMMENT '是否显示：0-否，1-是',
    is_cache INT DEFAULT 0 COMMENT '是否缓存：0-否，1-是',
    status INT DEFAULT 1 COMMENT '状态：0-禁用，1-正常',
    remark VARCHAR(255) COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    create_by BIGINT COMMENT '创建人',
    update_by BIGINT COMMENT '更新人',
    deleted INT DEFAULT 0 COMMENT '删除标记',
    INDEX idx_parent_id (parent_id),
    INDEX idx_permission_type (permission_type),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='权限(菜单+按钮)表';

-- =============================================
-- 5. 角色-权限关联表
-- =============================================
CREATE TABLE IF NOT EXISTS sys_role_permission (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    role_id BIGINT NOT NULL COMMENT '角色ID',
    permission_id BIGINT NOT NULL COMMENT '权限ID',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    create_by BIGINT COMMENT '创建人',
    UNIQUE KEY uk_role_permission (role_id, permission_id),
    INDEX idx_role_id (role_id),
    INDEX idx_permission_id (permission_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色-权限关联表';

-- =============================================
-- 6. 表级权限配置表
-- =============================================
CREATE TABLE IF NOT EXISTS sys_table_permission (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    tenant_id BIGINT COMMENT '租户ID(NULL表示系统级)',
    role_id BIGINT COMMENT '角色ID(NULL表示系统级)',
    table_name VARCHAR(100) NOT NULL COMMENT '表名',
    table_comment VARCHAR(255) COMMENT '表描述',
    permission_level INT DEFAULT 1 COMMENT '权限级别：1-只读，2-读写，3-完全控制',
    allow_query INT DEFAULT 1 COMMENT '允许查询：0-否，1-是',
    allow_insert INT DEFAULT 1 COMMENT '允许新增：0-否，1-是',
    allow_update INT DEFAULT 1 COMMENT '允许修改：0-否，1-是',
    allow_delete INT DEFAULT 0 COMMENT '允许删除：0-否，1-是',
    allow_export INT DEFAULT 1 COMMENT '允许导出：0-否，1-是',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    create_by BIGINT COMMENT '创建人',
    update_by BIGINT COMMENT '更新人',
    deleted INT DEFAULT 0 COMMENT '删除标记',
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_role_id (role_id),
    INDEX idx_table_name (table_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='表级权限配置表';

-- =============================================
-- 7. 字段级权限配置表
-- =============================================
CREATE TABLE IF NOT EXISTS sys_field_permission (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    tenant_id BIGINT COMMENT '租户ID(NULL表示系统级)',
    role_id BIGINT COMMENT '角色ID(NULL表示系统级)',
    table_name VARCHAR(100) NOT NULL COMMENT '表名',
    field_name VARCHAR(100) NOT NULL COMMENT '字段名',
    field_comment VARCHAR(255) COMMENT '字段描述',
    visible INT DEFAULT 1 COMMENT '是否可见：0-否，1-是',
    editable INT DEFAULT 1 COMMENT '是否可编辑：0-否，1-是',
    required INT DEFAULT 0 COMMENT '是否必填：0-否，1-是',
    masking_type VARCHAR(20) COMMENT '脱敏类型：none/mobile/email/idcard/bank',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    create_by BIGINT COMMENT '创建人',
    update_by BIGINT COMMENT '更新人',
    deleted INT DEFAULT 0 COMMENT '删除标记',
    UNIQUE KEY uk_tenant_role_table_field (tenant_id, role_id, table_name, field_name),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_role_id (role_id),
    INDEX idx_table_name (table_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='字段级权限配置表';

-- =============================================
-- 8. 部门表(支持数据范围隔离)
-- =============================================
CREATE TABLE IF NOT EXISTS sys_dept (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '部门ID',
    tenant_id BIGINT COMMENT '所属租户',
    parent_id BIGINT DEFAULT 0 COMMENT '父部门ID',
    dept_name VARCHAR(50) NOT NULL COMMENT '部门名称',
    dept_code VARCHAR(50) COMMENT '部门编码',
    leader_user_id BIGINT COMMENT '部门负责人ID',
    phone VARCHAR(20) COMMENT '联系电话',
    email VARCHAR(100) COMMENT '部门邮箱',
    status INT DEFAULT 1 COMMENT '状态：0-禁用，1-正常',
    dept_sort INT DEFAULT 0 COMMENT '排序号',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    create_by BIGINT COMMENT '创建人',
    update_by BIGINT COMMENT '更新人',
    deleted INT DEFAULT 0 COMMENT '删除标记',
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_parent_id (parent_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='部门表';

-- =============================================
-- 9. 初始化系统管理员角色(仅租户0可用)
-- =============================================
INSERT INTO sys_role (role_code, role_name, tenant_id, role_type, status, role_sort, data_scope, description) VALUES
('SUPER_ADMIN', '超级管理员', NULL, 1, 1, 1, 1, '系统超级管理员，拥有所有权限'),
('TENANT_ADMIN', '租户管理员', NULL, 2, 1, 2, 1, '租户管理员，管理本租户'),
('OPERATOR', '操作员', NULL, 2, 1, 3, 2, '普通操作员，按部门数据隔离'),
('VIEWER', '访客', NULL, 2, 1, 4, 3, '只读访客，仅可见本人数据');

-- =============================================
-- 10. 初始化权限(菜单树)
-- =============================================
INSERT INTO sys_permission (permission_code, permission_name, parent_id, permission_type, path, component, icon, menu_sort) VALUES
-- 一级菜单
('SYSTEM', '系统管理', 0, 1, '/system', 'Layout', 'setting', 100),
('SYSTEM_USER', '用户管理', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='SYSTEM') AS t), 1, '/system/user', 'system/list/index', 'user', 1),
('SYSTEM_ROLE', '角色管理', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='SYSTEM') AS t), 1, '/system/role', 'system/role/index', 'role', 2),
('SYSTEM_DEPT', '部门管理', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='SYSTEM') AS t), 1, '/system/dept', 'system/dept/index', 'dept', 3),
('SYSTEM_TENANT', '租户管理', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='SYSTEM') AS t), 1, '/system/tenant', 'system/tenant/index', 'tenant', 4),
('SYSTEM_PERMISSION', '权限配置', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='SYSTEM') AS t), 1, '/system/permission', 'system/permission/index', 'lock', 5),
('SYSTEM_AUDIT', '审计日志', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='SYSTEM') AS t), 1, '/system/audit', 'system/listAuditLog/index', 'log', 6),
-- 业务菜单
('BUSINESS', '业务管理', 0, 1, '/business', 'Layout', 'app', 200),
('BUSINESS_DYNAMIC', '动态表格', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='BUSINESS') AS t), 1, '/business/dynamic', 'aiDynamic/index', 'table', 1),
('BUSINESS_WIZARD', '配置向导', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='BUSINESS') AS t), 1, '/business/wizard', 'wizard/index', 'wizard', 2),
('BUSINESS_CONFIG', '页面配置', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='BUSINESS') AS t), 1, '/config', 'operation/paramConfig/index', 'config', 3),
-- 按钮权限(在组件中用PermissionWrapper控制)
('USER_ADD', '新增用户', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='SYSTEM_USER') AS t), 2, NULL, NULL, NULL, 1),
('USER_EDIT', '编辑用户', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='SYSTEM_USER') AS t), 2, NULL, NULL, NULL, 2),
('USER_DELETE', '删除用户', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='SYSTEM_USER') AS t), 2, NULL, NULL, NULL, 3),
('ROLE_ASSIGN', '分配角色', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='SYSTEM_ROLE') AS t), 2, NULL, NULL, NULL, 1),
('TABLE_CONFIG', '表权限配置', (SELECT id FROM (SELECT id FROM sys_permission WHERE permission_code='SYSTEM_PERMISSION') AS t), 2, NULL, NULL, NULL, 1);
