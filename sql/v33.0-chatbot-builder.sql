-- V33.0 AI Chatbot Builder
-- 对话流程表
CREATE TABLE IF NOT EXISTS sys_chatbot_flow (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '流程名称',
    description TEXT COMMENT '流程描述',
    flow_key VARCHAR(100) NOT NULL UNIQUE COMMENT '流程唯一标识',
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT' COMMENT '状态: DRAFT/PUBLISHED/ARCHIVED',
    version INT DEFAULT 1 COMMENT '版本号',
    variables JSON COMMENT '全局变量(JSON)',
    settings JSON COMMENT '流程设置(JSON)',
    execution_count INT DEFAULT 0 COMMENT '执行次数',
    avg_duration_ms INT DEFAULT 0 COMMENT '平均执行时长(毫秒)',
    success_rate DECIMAL(5,2) DEFAULT 0 COMMENT '成功率(%)',
    is_active TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_flow_key (flow_key),
    INDEX idx_status (status),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='对话流程表';

-- 对话节点表
CREATE TABLE IF NOT EXISTS sys_chatbot_node (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    flow_id BIGINT NOT NULL COMMENT '流程ID',
    node_key VARCHAR(100) NOT NULL COMMENT '节点唯一标识',
    node_type VARCHAR(30) NOT NULL COMMENT '节点类型: WELCOME/INTENT/RICH_RESPONSE/CONDITION/BRANCH/ACTION/END',
    positionx INT DEFAULT 0 COMMENT '画布X坐标',
    positiony INT DEFAULT 0 COMMENT '画布Y坐标',
    config JSON COMMENT '节点配置(JSON)',
    output_mapping JSON COMMENT '输出映射(JSON)',
    description TEXT COMMENT '节点描述',
    timeout_ms INT DEFAULT 30000 COMMENT '超时时间(毫秒)',
    retry_count INT DEFAULT 0 COMMENT '重试次数',
    is_enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_flow_node (flow_id, node_key),
    INDEX idx_flow_id (flow_id),
    INDEX idx_node_type (node_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='对话节点表';

-- 对话节点连线表
CREATE TABLE IF NOT EXISTS sys_chatbot_edge (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    flow_id BIGINT NOT NULL COMMENT '流程ID',
    source_node_id BIGINT NOT NULL COMMENT '源节点ID',
    target_node_id BIGINT NOT NULL COMMENT '目标节点ID',
    edge_type VARCHAR(30) DEFAULT 'DEFAULT' COMMENT '连线类型: DEFAULT/CONDITION/TRUE/FALSE',
    condition_expr TEXT COMMENT '条件表达式(用于CONDITION类型)',
    is_enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    positionx INT DEFAULT 0 COMMENT '曲线控制点X',
    positiony INT DEFAULT 0 COMMENT '曲线控制点Y',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_flow_id (flow_id),
    INDEX idx_source_node (source_node_id),
    INDEX idx_target_node (target_node_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='对话节点连线表';

-- 对话会话表
CREATE TABLE IF NOT EXISTS sys_chatbot_session (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_key VARCHAR(100) NOT NULL UNIQUE COMMENT '会话唯一标识',
    flow_id BIGINT NOT NULL COMMENT '流程ID',
    user_id BIGINT COMMENT '用户ID(可选)',
    user_name VARCHAR(100) COMMENT '用户名称',
    channel VARCHAR(30) DEFAULT 'WEB' COMMENT '渠道: WEB/WECHAT/DINGTALK/SLACK',
    context JSON COMMENT '会话上下文(JSON)',
    current_node_id BIGINT COMMENT '当前节点ID',
    variables JSON COMMENT '会话变量(JSON)',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' COMMENT '状态: ACTIVE/PAUSED/COMPLETED/EXPIRED',
    message_count INT DEFAULT 0 COMMENT '消息数量',
    start_at DATETIME COMMENT '开始时间',
    end_at DATETIME COMMENT '结束时间',
    duration_seconds INT COMMENT '持续时长(秒)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_session_key (session_key),
    INDEX idx_flow_id (flow_id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='对话会话表';

-- 对话消息表
CREATE TABLE IF NOT EXISTS sys_chatbot_message (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id BIGINT NOT NULL COMMENT '会话ID',
    node_id BIGINT COMMENT '节点ID',
    direction VARCHAR(10) NOT NULL COMMENT '方向: IN/OUT',
    content TEXT NOT NULL COMMENT '消息内容',
    content_type VARCHAR(30) DEFAULT 'TEXT' COMMENT '内容类型: TEXT/IMAGE/QUICK_REPLY/CAROUSEL/TEMPLATE',
    metadata JSON COMMENT '元数据(JSON)',
    is_error TINYINT(1) DEFAULT 0 COMMENT '是否错误',
    latency_ms INT COMMENT '响应延迟(毫秒)',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_session_id (session_id),
    INDEX idx_node_id (node_id),
    INDEX idx_direction (direction),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='对话消息表';

-- 意图配置表
CREATE TABLE IF NOT EXISTS sys_chatbot_intent (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    flow_id BIGINT NOT NULL COMMENT '流程ID',
    intent_key VARCHAR(100) NOT NULL COMMENT '意图唯一标识',
    intent_name VARCHAR(100) NOT NULL COMMENT '意图名称',
    description TEXT COMMENT '意图描述',
    patterns JSON NOT NULL COMMENT '匹配模式(JSON数组: 关键词/正则)',
    priority INT DEFAULT 0 COMMENT '优先级(数字越大优先级越高)',
    required_entities JSON COMMENT '必需实体(JSON数组)',
    response_template TEXT COMMENT '默认回复模板',
    action_config JSON COMMENT '动作配置(JSON)',
    is_active TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    match_count INT DEFAULT 0 COMMENT '匹配次数',
    success_count INT DEFAULT 0 COMMENT '成功次数',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_flow_intent (flow_id, intent_key),
    INDEX idx_flow_id (flow_id),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='意图配置表';

-- 实体抽取规则表
CREATE TABLE IF NOT EXISTS sys_chatbot_entity (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    flow_id BIGINT NOT NULL COMMENT '流程ID',
    entity_key VARCHAR(100) NOT NULL COMMENT '实体唯一标识',
    entity_name VARCHAR(100) NOT NULL COMMENT '实体名称',
    entity_type VARCHAR(30) DEFAULT 'CUSTOM' COMMENT '实体类型: CUSTOM/SYSTEM/BUILTIN',
    extraction_rule JSON NOT NULL COMMENT '抽取规则(JSON)',
    synonyms JSON COMMENT '同义词映射(JSON)',
    regex_pattern VARCHAR(500) COMMENT '正则表达式',
    dict_values JSON COMMENT '词典值(JSON数组)',
    is_required TINYINT(1) DEFAULT 0 COMMENT '是否必需',
    validation_rule VARCHAR(500) COMMENT '校验规则',
    prompt_template VARCHAR(500) COMMENT '追问模板',
    user_id BIGINT DEFAULT 0 COMMENT '创建用户',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_flow_entity (flow_id, entity_key),
    INDEX idx_flow_id (flow_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='实体抽取规则表';
