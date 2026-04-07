import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useDroppable, DragOverlay } from '@dnd-kit/core';
import { Card, Spin } from 'antd';
import { NODE_DEFINITIONS, NodeType, NodeDefinition } from './NodePalette';

// ============ Types ============

export interface WorkflowNode {
  id: string;
  type: NodeType;
  name: string;
  config: object;
  position: { x: number; y: number };
  orderIndex: number;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
}

export interface WorkflowDefinition {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

interface NodePosition {
  x: number;
  y: number;
}

interface CanvasNodeProps {
  node: WorkflowNode;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onPositionChange: (id: string, position: NodePosition) => void;
  onStartConnect: (id: string) => void;
  onEndConnect: (id: string) => void;
  connectingFrom: string | null;
  isConnecting: boolean;
}

// ============ Node Component ============

const CanvasNode: React.FC<CanvasNodeProps> = ({
  node,
  isSelected,
  onSelect,
  onPositionChange,
  onStartConnect,
  onEndConnect,
  connectingFrom,
  isConnecting,
}) => {
  const nodeDef = NODE_DEFINITIONS.find((d) => d.type === node.type);
  const [dragging, setDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const nodeRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if ((e.target as HTMLElement).closest('.node-action-btn')) return;
      setDragging(true);
      const rect = nodeRef.current?.getBoundingClientRect();
      if (rect) {
        setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }
      onSelect(node.id);
    },
    [node.id, onSelect]
  );

  useEffect(() => {
    if (!dragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const canvas = nodeRef.current?.parentElement;
      if (!canvas) return;
      const canvasRect = canvas.getBoundingClientRect();
      const newX = e.clientX - canvasRect.left - dragOffset.x;
      const newY = e.clientY - canvasRect.top - dragOffset.y;
      onPositionChange(node.id, { x: Math.max(0, newX), y: Math.max(0, newY) });
    };

    const handleMouseUp = () => setDragging(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging, dragOffset, node.id, onPositionChange]);

  const isConnectTarget = isConnecting && connectingFrom !== node.id;

  return (
    <div
      ref={nodeRef}
      onMouseDown={handleMouseDown}
      style={{
        position: 'absolute',
        left: node.position.x,
        top: node.position.y,
        width: 160,
        zIndex: isSelected ? 10 : 1,
      }}
    >
      <Card
        size="small"
        style={{
          border: isSelected ? '2px solid #1890ff' : isConnectTarget ? '2px dashed #1890ff' : '1px solid #d9d9d9',
          background: isConnectTarget ? '#f0f7ff' : '#fff',
          cursor: dragging ? 'grabbing' : 'grab',
          userSelect: 'none',
        }}
        bodyStyle={{ padding: '8px 12px', textAlign: 'center' }}
      >
        <div style={{ fontSize: 20 }}>{nodeDef?.icon}</div>
        <div style={{ fontSize: 13, fontWeight: 500, marginTop: 4 }}>{node.name}</div>
        <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{nodeDef?.label}</div>
      </Card>

      {/* Connection ports */}
      <div
        className="node-action-btn"
        style={{
          position: 'absolute',
          right: -8,
          top: '50%',
          transform: 'translateY(-50%)',
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: connectingFrom === node.id ? '#1890ff' : '#52c41a',
          border: '2px solid #fff',
          cursor: 'crosshair',
          zIndex: 20,
        }}
        onMouseDown={(e) => {
          e.stopPropagation();
          onStartConnect(node.id);
        }}
        onMouseUp={(e) => {
          e.stopPropagation();
          onEndConnect(node.id);
        }}
        title="连接"
      />
      <div
        className="node-action-btn"
        style={{
          position: 'absolute',
          left: -8,
          top: '50%',
          transform: 'translateY(-50%)',
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: isConnecting ? '#1890ff' : '#fa8c16',
          border: '2px solid #fff',
          cursor: 'crosshair',
          zIndex: 20,
        }}
        title="接收连接"
        onMouseUp={(e) => {
          e.stopPropagation();
          onEndConnect(node.id);
        }}
      />
    </div>
  );
};

// ============ Edge SVG ============

interface EdgeLineProps {
  edge: WorkflowEdge;
  nodes: WorkflowNode[];
}

const EdgeLine: React.FC<EdgeLineProps> = ({ edge, nodes }) => {
  const sourceNode = nodes.find((n) => n.id === edge.source);
  const targetNode = nodes.find((n) => n.id === edge.target);
  if (!sourceNode || !targetNode) return null;

  const sx = sourceNode.position.x + 160; // right edge of source
  const sy = sourceNode.position.y + 40; // middle
  const tx = targetNode.position.x; // left edge of target
  const ty = targetNode.position.y + 40;

  const midX = (sx + tx) / 2;

  const path = `M ${sx} ${sy} C ${midX} ${sy}, ${midX} ${ty}, ${tx} ${ty}`;

  return (
    <g>
      <path
        d={path}
        stroke="#1890ff"
        strokeWidth={2}
        fill="none"
        markerEnd="url(#arrowhead)"
      />
    </g>
  );
};

// ============ Main Canvas ============

interface WorkflowCanvasProps {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  onNodesChange: (nodes: WorkflowNode[]) => void;
  onEdgesChange: (edges: WorkflowEdge[]) => void;
  onSelectNode: (id: string | null) => void;
  loading?: boolean;
}

const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({
  nodes,
  edges,
  selectedNodeId,
  onNodesChange,
  onEdgesChange,
  onSelectNode,
  loading = false,
}) => {
  const { setNodeRef, isOver } = useDroppable({ id: 'canvas' });
  const containerRef = useRef<HTMLDivElement>(null);
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [connectingLine, setConnectingLine] = useState<{ x: number; y: number } | null>(null);

  // Handle canvas click to deselect
  const handleCanvasClick = useCallback(() => {
    onSelectNode(null);
  }, [onSelectNode]);

  // Handle node position change
  const handleNodePositionChange = useCallback(
    (id: string, position: NodePosition) => {
      onNodesChange(nodes.map((n) => (n.id === id ? { ...n, position } : n)));
    },
    [nodes, onNodesChange]
  );

  // Handle connect start
  const handleStartConnect = useCallback((id: string) => {
    setConnectingFrom(id);
  }, []);

  // Handle mouse move for connection line preview
  useEffect(() => {
    if (!connectingFrom) {
      setConnectingLine(null);
      return;
    }
    const handleMouseMove = (e: MouseEvent) => {
      const canvas = containerRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      setConnectingLine({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    };
    const handleMouseUp = () => {
      setConnectingFrom(null);
      setConnectingLine(null);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [connectingFrom]);

  // Handle connect end
  const handleEndConnect = useCallback(
    (targetId: string) => {
      if (connectingFrom && connectingFrom !== targetId) {
        // Check if edge already exists
        const exists = edges.some(
          (e) => e.source === connectingFrom && e.target === targetId
        );
        if (!exists) {
          const newEdge: WorkflowEdge = {
            id: `e-${Date.now()}`,
            source: connectingFrom,
            target: targetId,
          };
          onEdgesChange([...edges, newEdge]);
        }
      }
      setConnectingFrom(null);
      setConnectingLine(null);
    },
    [connectingFrom, edges, onEdgesChange]
  );

  const sourceNode = connectingFrom ? nodes.find((n) => n.id === connectingFrom) : null;

  return (
    <div
      ref={(el) => {
        setNodeRef(el);
        (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
      }}
      onClick={handleCanvasClick}
      style={{
        flex: 1,
        position: 'relative',
        overflow: 'auto',
        background: isOver ? '#f0f7ff' : '#fafafa',
        backgroundImage: 'radial-gradient(circle, #d9d9d9 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        minHeight: 500,
        border: '1px solid #d9d9d9',
        borderRadius: 4,
      }}
    >
      {loading && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.8)', zIndex: 100 }}>
          <Spin tip="加载中..." />
        </div>
      )}

      {/* SVG layer for edges */}
      <svg
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#1890ff" />
          </marker>
        </defs>
        {edges.map((edge) => (
          <EdgeLine key={edge.id} edge={edge} nodes={nodes} />
        ))}

        {/* Connection preview line */}
        {connectingFrom && sourceNode && connectingLine && (
          <path
            d={`M ${sourceNode.position.x + 160} ${sourceNode.position.y + 40} L ${connectingLine.x} ${connectingLine.y}`}
            stroke="#1890ff"
            strokeWidth={2}
            strokeDasharray="5,5"
            fill="none"
          />
        )}
      </svg>

      {/* Nodes layer */}
      {nodes.map((node) => (
        <CanvasNode
          key={node.id}
          node={node}
          isSelected={selectedNodeId === node.id}
          onSelect={onSelectNode}
          onPositionChange={handleNodePositionChange}
          onStartConnect={handleStartConnect}
          onEndConnect={handleEndConnect}
          connectingFrom={connectingFrom}
          isConnecting={!!connectingFrom}
        />
      ))}

      {nodes.length === 0 && !loading && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bbb', fontSize: 14 }}>
          从左侧拖拽节点到此处
        </div>
      )}
    </div>
  );
};

export default WorkflowCanvas;
