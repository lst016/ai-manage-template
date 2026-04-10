-- V33.0 Real-time Collaboration V2
-- 协作会话表
CREATE TABLE IF NOT EXISTS sys_collab_session_v2 (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_key VARCHAR(100) NOT NULL UNIQUE COMMENT '会话唯一标识',
    session_type VARCHAR(30) NOT NULL COMMENT '会话类型: FLOW_EDITOR/TABLE_CONFIG/SCHEMA_DESIGN',
    resource_id BIGINT COMMENT '关联资源ID(如flowId/tableId)',
    resource_type VARCHAR(50) COMMENT '资源类型',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' COMMENT '状态: ACTIVE/ARCHIVED',
    lock_owner VARCHAR(100) COMMENT '当前锁持有者',
    lock_expires_at DATETIME COMMENT '锁过期时间',
    version INT DEFAULT 1 COMMENT '文档版本号(用于OT)',
    active_users JSON COMMENT '活跃用户列表(JSON数组)',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_session_key (session_key),
    INDEX idx_resource (resource_id, resource_type),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='协作会话表v2';

-- 协作操作记录表
CREATE TABLE IF NOT EXISTS sys_collab_operation (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id BIGINT NOT NULL COMMENT '会话ID',
    operation_type VARCHAR(30) NOT NULL COMMENT '操作类型: INSERT/UPDATE/DELETE/LOCK/UNLOCK',
    document_version INT NOT NULL COMMENT '操作时的文档版本',
    user_id VARCHAR(100) NOT NULL COMMENT '操作用户ID',
    user_name VARCHAR(100) COMMENT '操作用户名称',
    path VARCHAR(500) COMMENT '操作路径(字段/节点路径)',
    operation_data JSON COMMENT '操作数据(JSON, OT格式)',
    revision_id BIGINT COMMENT '修订版本ID(用于OT冲突解决)',
    base_version INT COMMENT '基准版本号(用于OT)',
    is_committed TINYINT(1) DEFAULT 1 COMMENT '是否已提交',
    client_id VARCHAR(100) COMMENT '客户端ID(用于去重)',
    timestamp_ms BIGINT COMMENT '客户端时间戳',
    creator_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_session_id (session_id),
    INDEX idx_document_version (document_version),
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='协作操作记录表';
