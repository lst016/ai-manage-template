import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Modal, Input, List, Typography, Empty, Divider } from 'antd';
import { useNavigate } from 'react-router-dom';
import './CommandPalette.css';

const { Text } = Typography;

// 快捷命令配置
interface CommandItem {
  id: string;
  label: string;
  shortcut?: string[];
  action?: () => void;
  path?: string;
  category: string;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  // 命令列表
  const commands: CommandItem[] = useMemo(() => [
    // 首页
    { id: 'home', label: '首页', path: '/', category: '导航' },
    { id: 'dashboard', label: '仪表盘概览', path: '/dashboard', category: '导航' },
    { id: 'dashboard-builder', label: '构建仪表盘', path: '/dashboard/builder', category: '导航' },

    // 配置管理
    { id: 'config', label: '页面配置', path: '/config', category: '配置管理' },
    { id: 'datasource', label: '数据源', path: '/config/datasource', category: '配置管理' },
    { id: 'relation', label: '表关联', path: '/config/relation', category: '配置管理' },
    { id: 'plugin', label: '插件管理', path: '/config/plugin', category: '配置管理' },
    { id: 'template', label: '模板市场', path: '/config/template', category: '配置管理' },

    // 运维中心
    { id: 'ops-health', label: '系统健康', path: '/ops/health', category: '运维中心' },
    { id: 'ops-job', label: '定时任务', path: '/ops/job', category: '运维中心' },
    { id: 'ops-export', label: '导出任务', path: '/ops/export', category: '运维中心' },
    { id: 'ops-notification', label: '通知中心', path: '/ops/notification', category: '运维中心' },
    { id: 'ops-backup', label: '备份管理', path: '/ops/backup', category: '运维中心' },

    // 系统管理
    { id: 'tenant', label: '租户管理', path: '/system/tenant', category: '系统管理' },
    { id: 'role', label: '角色管理', path: '/system/role', category: '系统管理' },
    { id: 'permission', label: '权限管理', path: '/system/permission', category: '系统管理' },
    { id: 'department', label: '部门管理', path: '/system/department', category: '系统管理' },
    { id: 'user', label: '用户管理', path: '/system/user', category: '系统管理' },
    { id: 'plugin-market', label: '插件市场', path: '/system/plugin-market', category: '系统管理' },

    // 工作流
    { id: 'workflow', label: '工作流列表', path: '/workflow', category: '工作流' },
    { id: 'workflow-templates', label: '模板库', path: '/workflow/templates', category: '工作流' },
    { id: 'workflow-trigger', label: '自动化触发', path: '/workflow/trigger', category: '工作流' },
    { id: 'workflow-analytics', label: '执行分析', path: '/workflow/analytics', category: '工作流' },

    // 工具
    { id: 'webhook', label: 'Webhook管理', path: '/webhook', category: '工具' },
    { id: 'ai-task', label: 'AI任务', path: '/ai-task', category: '工具' },
    { id: 'ai-feedback', label: '反馈分析', path: '/ai-feedback/stats', category: '工具' },
    { id: 'ai-analytics', label: 'AI分析助手', path: '/ai/analytics', category: '工具' },
    { id: 'import', label: '数据导入', path: '/tools/import', category: '工具' },
    { id: 'pipeline', label: 'Data Pipeline', path: '/tools/pipeline', category: '工具' },
    { id: 'notification-template', label: '通知模板', path: '/tools/notification-template', category: '工具' },

    // 其他
    { id: 'audit-log', label: '审计日志', path: '/audit/log', category: '其他' },
    { id: 'audit-analytics', label: '审计分析', path: '/analytics/audit', category: '其他' },
    { id: 'wizard', label: '创建表管理', path: '/wizard', category: '其他' },
  ], []);

  // 全局快捷键监听
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K 打开命令面板
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
      // Escape 关闭
      if (e.key === 'Escape' && open) {
        e.preventDefault();
        onOpenChange(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  // 处理命令选择
  const handleSelect = useCallback((command: CommandItem) => {
    if (command.path) {
      navigate(command.path);
    }
    if (command.action) {
      command.action();
    }
    onOpenChange(false);
    setSearch('');
  }, [navigate, onOpenChange]);

  // 按分类分组
  const groupedCommands = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};
    commands.forEach((cmd) => {
      if (!groups[cmd.category]) {
        groups[cmd.category] = [];
      }
      groups[cmd.category].push(cmd);
    });
    return groups;
  }, [commands]);

  // 过滤命令
  const filteredCommands = useMemo(() => {
    if (!search.trim()) return [];
    const lower = search.toLowerCase();
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(lower) ||
        cmd.category.toLowerCase().includes(lower)
    );
  }, [commands, search]);

  // 渲染内容
  const renderContent = () => {
    if (search.trim()) {
      // 搜索模式：扁平展示
      if (filteredCommands.length === 0) {
        return <Empty description="未找到匹配的命令" image={Empty.PRESENTED_IMAGE_SIMPLE} />;
      }
      return (
        <List
          dataSource={filteredCommands}
          renderItem={(item) => (
            <List.Item
              className="command-list-item"
              onClick={() => handleSelect(item)}
            >
              <div className="command-item-content">
                <span className="command-item-label">{item.label}</span>
                <Text type="secondary" className="command-item-category">{item.category}</Text>
              </div>
            </List.Item>
          )}
        />
      );
    }

    // 非搜索模式：分组展示
    return (
      <div className="command-grouped-list">
        {Object.entries(groupedCommands).map(([category, cmds]) => (
          <div key={category} className="command-group">
            <Divider orientation="left" plain style={{ margin: '8px 0', fontSize: 12, color: '#999' }}>
              {category}
            </Divider>
            <List
              dataSource={cmds}
              renderItem={(item) => (
                <List.Item
                  className="command-list-item"
                  onClick={() => handleSelect(item)}
                >
                  <div className="command-item-content">
                    <span className="command-item-label">{item.label}</span>
                    {item.shortcut && (
                      <div className="command-item-shortcut">
                        {item.shortcut.map((key) => (
                          <kbd key={key} className="command-kbd">{key}</kbd>
                        ))}
                      </div>
                    )}
                  </div>
                </List.Item>
              )}
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <Modal
      title="命令面板"
      open={open}
      onCancel={() => onOpenChange(false)}
      footer={null}
      width={560}
      centered
      destroyOnClose
      className="command-palette-modal"
    >
      <Input
        placeholder="输入搜索命令..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        autoFocus
        className="command-input"
        prefix={<span style={{ opacity: 0.5 }}>⌘K</span>}
      />
      <div className="command-list">
        {renderContent()}
      </div>
    </Modal>
  );
}

export default CommandPalette;
