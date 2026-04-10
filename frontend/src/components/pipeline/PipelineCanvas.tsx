import React, { useState, useCallback, useRef, useEffect } from 'react';
import { message } from 'antd';
import type { PipelineNode, PipelineEdge, NodeType } from '../../api/modelPipeline';

export interface CanvasNode extends PipelineNode {
  x: number;
  y: number;
}

interface PipelineCanvasProps {
  nodes: PipelineNode[];
  edges: PipelineEdge[];
  selectedNodeId?: number;
  onNodeClick?: (node: PipelineNode) => void;
  onNodeDragEnd?: (node: PipelineNode, x: number, y: number) => void;
  onEdgeCreate?: (sourceNodeId: number, targetNodeId: number) => void;
}

const NODE_COLORS: Record<NodeType, { bg: string; border: string; icon: string }> = {
  MODEL: { bg: '#e6f7ff', border: '#1890ff', icon: '🤖' },
  ROUTER: { bg: '#fff7e6', border: '#fa8c16', icon: '🔀' },
  ENSEMBLE: { bg: '#f6ffed', border: '#52c41a', icon: '🎭' },
  TRANSFORM: { bg: '#f9f0ff', border: '#722ed1', icon: '⚡' },
};

const PipelineCanvas: React.FC<PipelineCanvasProps> = ({
  nodes,
  edges,
  selectedNodeId,
  onNodeClick,
  onNodeDragEnd,
  onEdgeCreate,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [canvasNodes, setCanvasNodes] = useState<CanvasNode[]>([]);
  const [draggingNode, setDraggingNode] = useState<CanvasNode | null>(null);
  const [connectingFrom, setConnectingFrom] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    setCanvasNodes((prev) => {
      return nodes.map((node) => {
        const existing = prev.find((n) => n.id === node.id);
        if (existing) {
          return { ...existing, ...node };
        }
        const index = nodes.indexOf(node);
        return {
          ...node,
          x: 100 + (index % 4) * 180,
          y: 100 + Math.floor(index / 4) * 120,
        };
      });
    });
  }, [nodes]);

  const getMousePos = useCallback((e: React.MouseEvent) => {
    const container = containerRef.current;
    if (!container) return { x: 0, y: 0 };
    const rect = container.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, []);

  const findNodeAtPosition = useCallback(
    (x: number, y: number): CanvasNode | undefined => {
      return canvasNodes.find((node) => {
        const dx = x - node.x;
        const dy = y - node.y;
        return Math.abs(dx) <= 70 && Math.abs(dy) <= 35;
      });
    },
    [canvasNodes]
  );

  const handleMouseDown = (e: React.MouseEvent, node: CanvasNode) => {
    e.stopPropagation();
    if (e.shiftKey) {
      setConnectingFrom(node.id!);
    } else {
      setDraggingNode(node);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const pos = getMousePos(e);
    setMousePos(pos);
    if (draggingNode) {
      setCanvasNodes((prev) =>
        prev.map((n) => (n.id === draggingNode.id ? { ...n, x: pos.x, y: pos.y } : n))
      );
    }
  };

  const handleMouseUp = () => {
    if (connectingFrom !== null) {
      const targetNode = findNodeAtPosition(mousePos.x, mousePos.y);
      if (targetNode && targetNode.id !== connectingFrom) {
        const exists = edges.some(
          (e) => e.sourceNodeId === connectingFrom && e.targetNodeId === targetNode.id
        );
        if (!exists) {
          onEdgeCreate?.(connectingFrom, targetNode.id!);
          message.success('连接已创建');
        }
      }
      setConnectingFrom(null);
    }
    if (draggingNode) {
      const node = canvasNodes.find((n) => n.id === draggingNode.id);
      if (node) {
        onNodeDragEnd?.(node, node.x, node.y);
      }
      setDraggingNode(null);
    }
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    const pos = getMousePos(e);
    const clickedNode = findNodeAtPosition(pos.x, pos.y);
    if (clickedNode) {
      onNodeClick?.(clickedNode);
    }
  };

  const renderConnections = () => {
    return edges.map((edge) => {
      const sourceNode = canvasNodes.find((n) => n.id === edge.sourceNodeId);
      const targetNode = canvasNodes.find((n) => n.id === edge.targetNodeId);
      if (!sourceNode || !targetNode) return null;

      const startX = sourceNode.x + 70;
      const startY = sourceNode.y;
      const endX = targetNode.x - 70;
      const endY = targetNode.y;

      const midX = (startX + endX) / 2;

      return (
        <svg key={edge.id} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          <path
            d={`M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`}
            stroke="#1890ff"
            strokeWidth={2}
            fill="none"
          />
          <polygon
            points={`${endX},${endY} ${endX - 10},${endY - 5} ${endX - 10},${endY + 5}`}
            fill="#1890ff"
          />
        </svg>
      );
    });
  };

  const renderConnectingLine = () => {
    if (connectingFrom === null) return null;
    const sourceNode = canvasNodes.find((n) => n.id === connectingFrom);
    if (!sourceNode) return null;

    return (
      <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        <line
          x1={sourceNode.x + 70}
          y1={sourceNode.y}
          x2={mousePos.x}
          y2={mousePos.y}
          stroke="#1890ff"
          strokeWidth={2}
          strokeDasharray="5,5"
        />
      </svg>
    );
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#fafafa',
        backgroundImage: 'radial-gradient(circle, #d9d9d9 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        border: '1px solid #d9d9d9',
        borderRadius: 4,
        overflow: 'hidden',
        position: 'relative',
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={handleCanvasClick}
    >
      {renderConnections()}
      {renderConnectingLine()}

      {canvasNodes.map((node) => {
        const colors = NODE_COLORS[node.nodeType] || NODE_COLORS.MODEL;
        const isSelected = selectedNodeId === node.id;
        const isConnecting = connectingFrom === node.id;

        return (
          <div
            key={node.id}
            style={{
              position: 'absolute',
              left: node.x - 70,
              top: node.y - 35,
              width: 140,
              height: 70,
              backgroundColor: colors.bg,
              border: `2px ${isSelected || isConnecting ? 'solid' : 'solid'} ${isSelected ? '#1890ff' : colors.border}`,
              borderRadius: 8,
              cursor: draggingNode?.id === node.id ? 'grabbing' : 'grab',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: isSelected ? '0 4px 12px rgba(24,144,255,0.3)' : '0 2px 6px rgba(0,0,0,0.1)',
              userSelect: 'none',
              transition: draggingNode?.id === node.id ? 'none' : 'box-shadow 0.2s',
            }}
            onMouseDown={(e) => handleMouseDown(e, node)}
          >
            <div style={{ fontSize: 20, marginBottom: 4 }}>{colors.icon}</div>
            <div style={{ fontSize: 12, fontWeight: 500, color: '#262626' }}>{node.name}</div>
            <div style={{ fontSize: 10, color: '#8c8c8c' }}>{node.nodeType}</div>
          </div>
        );
      })}

      {canvasNodes.length === 0 && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            color: '#8c8c8c',
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔧</div>
          <div>暂无节点</div>
          <div style={{ fontSize: 12, marginTop: 8 }}>从左侧面板拖拽添加节点</div>
          <div style={{ fontSize: 11, marginTop: 4, color: '#bfbfbf' }}>按住 Shift 并拖拽可创建连接</div>
        </div>
      )}
    </div>
  );
};

export default PipelineCanvas;
