-- V32.0 AI Lifecycle Platform

-- Prompt Template 表
CREATE TABLE IF NOT EXISTS sys_prompt_template (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL COMMENT '模板名称',
    description VARCHAR(500) COMMENT '模板描述',
    template_content TEXT NOT NULL COMMENT '模板内容，支持 {{variable}} 变量插值',
    variables JSON COMMENT '变量定义 [{"name":"xxx","type":"string","required":true}]',
    version INT DEFAULT 1 COMMENT '版本号',
    is_active TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    category VARCHAR(100) COMMENT '分类：chatbot/data-analysis/content-generation',
    created_by VARCHAR(100) COMMENT '创建人',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (is_active),
    INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI提示词模板表';

-- Model Registry 表
CREATE TABLE IF NOT EXISTS sys_model_registry (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    model_key VARCHAR(100) NOT NULL COMMENT '模型标识：gpt-4o/minimax-pro/qwen-max',
    model_name VARCHAR(200) NOT NULL COMMENT '模型名称',
    provider VARCHAR(100) NOT NULL COMMENT '提供商：openai/anthropic/minimax/alibaba',
    endpoint VARCHAR(500) COMMENT 'API端点',
    api_key_encrypted VARCHAR(500) COMMENT '加密的API Key',
    description TEXT COMMENT '模型描述',
    context_window INT COMMENT '上下文窗口大小（token）',
    capabilities JSON COMMENT '能力：["chat","vision","function-call"]',
    cost_per_1k_input DECIMAL(10,6) COMMENT '输入成本（$/1k token）',
    cost_per_1k_output DECIMAL(10,6) COMMENT '输出成本（$/1k token）',
    avg_latency_ms INT COMMENT '平均延迟（ms）',
    accuracy_score DECIMAL(5,2) COMMENT '准确率评分（0-100）',
    is_active TINYINT(1) DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE INDEX idx_model_key (model_key),
    INDEX idx_provider (provider)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI模型注册表';

-- Knowledge Base 表
CREATE TABLE IF NOT EXISTS sys_knowledge_base (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL COMMENT '知识库名称',
    description TEXT COMMENT '描述',
    embedding_model VARCHAR(100) COMMENT '向量化模型：bge-m3/bge-large',
    vector_dimension INT DEFAULT 1024 COMMENT '向量维度',
    document_count INT DEFAULT 0 COMMENT '文档数量',
    total_tokens INT DEFAULT 0 COMMENT '总Token数',
    is_active TINYINT(1) DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库表';

-- Knowledge Document 表
CREATE TABLE IF NOT EXISTS sys_knowledge_document (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    knowledge_base_id BIGINT NOT NULL,
    title VARCHAR(500) NOT NULL COMMENT '文档标题',
    content TEXT NOT NULL COMMENT '文档内容',
    content_hash VARCHAR(64) COMMENT '内容哈希，用于去重',
    vector_ids JSON COMMENT '向量ID列表',
    metadata JSON COMMENT '元数据：{"source":"xxx","page":1}',
    status VARCHAR(50) DEFAULT 'pending' COMMENT '状态：pending/processing/completed/failed',
    token_count INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (knowledge_base_id) REFERENCES sys_knowledge_base(id) ON DELETE CASCADE,
    INDEX idx_kb (knowledge_base_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文档表';

-- AI Agent 表
CREATE TABLE IF NOT EXISTS sys_ai_agent (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL COMMENT 'Agent名称',
    description TEXT COMMENT '描述',
    model_key VARCHAR(100) NOT NULL COMMENT '使用模型',
    system_prompt TEXT COMMENT '系统提示词',
    tools JSON COMMENT '工具配置：["web-search","calculator","database-query"]',
    knowledge_base_ids JSON COMMENT '关联知识库ID列表',
    is_active TINYINT(1) DEFAULT 1,
    execution_count INT DEFAULT 0 COMMENT '执行次数',
    success_rate DECIMAL(5,2) DEFAULT 0 COMMENT '成功率',
    avg_duration_ms INT DEFAULT 0 COMMENT '平均执行时长',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI Agent表';

-- AI Agent Execution 日志表
CREATE TABLE IF NOT EXISTS sys_ai_agent_execution (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    agent_id BIGINT NOT NULL,
    input_message TEXT NOT NULL COMMENT '输入消息',
    output_message TEXT COMMENT '输出消息',
    status VARCHAR(50) DEFAULT 'running' COMMENT '状态：running/completed/failed',
    error_message TEXT COMMENT '错误信息',
    duration_ms INT COMMENT '执行时长',
    tokens_used INT COMMENT 'Token消耗',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (agent_id) REFERENCES sys_ai_agent(id) ON DELETE CASCADE,
    INDEX idx_agent (agent_id),
    INDEX idx_status (status),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI Agent执行日志表';

-- 初始化种子数据
INSERT INTO sys_prompt_template (name, description, template_content, variables, category) VALUES
('通用助手', '通用对话助手模板', '你是一个友善的AI助手。请回答用户的问题：\n\n用户：{{user_message}}', '[{"name":"user_message","type":"string","required":true}]', 'chatbot'),
('数据分析助手', '用于数据分析的提示词', '你是一个数据分析专家。请分析以下数据并给出见解：\n\n数据：{{data_description}}\n\n分析要求：{{analysis_type}}', '[{"name":"data_description","type":"string","required":true},{"name":"analysis_type","type":"string","required":false}]', 'data-analysis'),
('内容生成助手', '用于内容生成的提示词', '请生成以下主题的内容：\n\n主题：{{topic}}\n\n风格：{{style}}\n\n长度：{{length}}', '[{"name":"topic","type":"string","required":true},{"name":"style","type":"string","required":false},{"name":"length","type":"string","required":false}]', 'content-generation');

INSERT INTO sys_model_registry (model_key, model_name, provider, description, context_window, capabilities, cost_per_1k_input, cost_per_1k_output) VALUES
('gpt-4o', 'GPT-4o', 'openai', 'OpenAI最新多模态模型', 128000, '["chat","vision","function-call"]', 0.005, 0.015),
('minimax-pro', 'MiniMax-Pro', 'minimax', '国内高性能模型', 100000, '["chat","vision"]', 0.01, 0.01),
('qwen-max', 'Qwen-Max', 'alibaba', '阿里通义千问最强模型', 100000, '["chat","vision"]', 0.02, 0.06);
