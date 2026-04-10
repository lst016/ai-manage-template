CREATE TABLE IF NOT EXISTS sys_backup_snapshot (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    snapshot_name VARCHAR(128) COMMENT '快照名称',
    snapshot_type VARCHAR(32) DEFAULT 'FULL' COMMENT '类型: FULL/INCREMENTAL',
    status VARCHAR(32) DEFAULT 'PENDING' COMMENT '状态: PENDING/RUNNING/COMPLETED/FAILED',
    size_bytes BIGINT DEFAULT 0 COMMENT '大小(字节)',
    storage_path VARCHAR(512) COMMENT '存储路径',
    retention_days INT DEFAULT 30 COMMENT '保留天数',
    description TEXT COMMENT '描述',
    completed_at DATETIME COMMENT '完成时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) COMMENT '备份快照表';

CREATE TABLE IF NOT EXISTS sys_backup_replication (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    snapshot_id BIGINT NOT NULL COMMENT '关联快照ID',
    target_region VARCHAR(64) COMMENT '目标区域',
    replication_status VARCHAR(32) DEFAULT 'PENDING' COMMENT '同步状态: PENDING/SYNCING/COMPLETED/FAILED/CANCELLED',
    replication_progress DOUBLE DEFAULT 0 COMMENT '复制进度 0-100',
    target_path VARCHAR(512) COMMENT '目标路径',
    completed_at DATETIME COMMENT '完成时间',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_snapshot_id (snapshot_id),
    INDEX idx_replication_status (replication_status)
) COMMENT '跨区复制表';
