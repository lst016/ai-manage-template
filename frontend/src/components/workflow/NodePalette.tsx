import React from 'react';
import { Card, Tooltip } from 'antd';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

export type NodeType = 'ai_report' | 'notify' | 'update_data' | 'condition' | 'wait';

export interface NodeDefinition {
  type: NodeType;
  label: string;
  icon: string;
  description: string;
  defaultConfig: object;
}

export const NODE_DEFINITIONS: NodeDefinition[] = [
  {
    type: 'ai_report',
    label: 'AI报告',
    icon: '🤖',
    description: '生成AI分析报告',
    defaultConfig: { title: '', template: '' },
  },
  {
    type: 'notify',
    label: '发送通知',
    icon: '📢',
    description: '向指定渠道发送通知',
    defaultConfig: { recipient: '', message: '', channel: 'email' },
  },
  {
    type: 'update_data',
    label: '更新数据',
    icon: '✏️',
    description: '更新数据库记录',
    defaultConfig: { table: '', fields: {}, where: {} },
  },
  {
    type: 'condition',
    label: '条件判断',
    icon: '🔀',
    description: '根据条件分支执行',
    defaultConfig: { expression: '', trueBranch: '', falseBranch: '' },
  },
  {
    type: 'wait',
    label: '等待',
    icon: '⏰',
    description: '等待指定时间后继续',
    defaultConfig: { seconds: 60 },
  },
];

interface DraggableNodeItemProps {
  node: NodeDefinition;
}

const DraggableNodeItem: React.FC<DraggableNodeItemProps> = ({ node }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${node.type}`,
    data: { type: 'palette', nodeType: node.type, nodeDef: node },
  });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    cursor: 'grab',
    marginBottom: 8,
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <Card size="small" hoverable style={{ textAlign: 'center' }}>
        <span style={{ fontSize: 20 }}>{node.icon}</span>
        <div style={{ marginTop: 4, fontSize: 12 }}>{node.label}</div>
      </Card>
    </div>
  );
};

interface NodePaletteProps {
  collapsed?: boolean;
  onCollapseChange?: (collapsed: boolean) => void;
}

const NodePalette: React.FC<NodePaletteProps> = ({ collapsed = false }) => {
  return (
    <div
      style={{
        width: collapsed ? 48 : 180,
        transition: 'width 0.2s',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {!collapsed && (
        <div>
          <div style={{ fontSize: 12, color: '#888', marginBottom: 8, padding: '0 4px' }}>
            拖拽节点到画布
          </div>
          {NODE_DEFINITIONS.map((node) => (
            <Tooltip key={node.type} title={node.description} placement="right">
              <DraggableNodeItem node={node} />
            </Tooltip>
          ))}
        </div>
      )}
    </div>
  );
};

export default NodePalette;
