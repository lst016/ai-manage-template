import React, { useCallback, useRef, useEffect, useState } from 'react';
import { message } from 'antd';
import type { KgEntity, KgRelation } from '../../api/knowledgeGraph';

export interface GraphNode {
  id: number;
  name: string;
  entityType: string;
  x?: number;
  y?: number;
  fx?: number;
  fy?: number;
}

export interface GraphLink {
  source: number | GraphNode;
  target: number | GraphNode;
  relationType: string;
}

interface GraphCanvasProps {
  entities: KgEntity[];
  relations: KgRelation[];
  selectedEntityId?: number;
  onNodeClick?: (entity: KgEntity) => void;
  onNodeDragEnd?: (entity: KgEntity, x: number, y: number) => void;
}

const GraphCanvas: React.FC<GraphCanvasProps> = ({
  entities,
  relations,
  selectedEntityId,
  onNodeClick,
  onNodeDragEnd,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [links, setLinks] = useState<GraphLink[]>([]);
  const [draggingNode, setDraggingNode] = useState<GraphNode | null>(null);
  const animationRef = useRef<number>();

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
    const nodeMap = new Map<number, GraphNode>();
    entities.forEach((entity, index) => {
      const existingNode = nodes.find((n) => n.id === entity.id);
      if (existingNode) {
        nodeMap.set(entity.id!, existingNode);
      } else {
        const angle = (2 * Math.PI * index) / entities.length;
        const radius = Math.min(dimensions.width, dimensions.height) * 0.3;
        nodeMap.set(entity.id!, {
          id: entity.id!,
          name: entity.name,
          entityType: entity.entityType,
          x: dimensions.width / 2 + radius * Math.cos(angle),
          y: dimensions.height / 2 + radius * Math.sin(angle),
        });
      }
    });
    setNodes(Array.from(nodeMap.values()));

    const newLinks: GraphLink[] = relations.map((rel) => ({
      source: rel.sourceEntityId,
      target: rel.targetEntityId,
      relationType: rel.relationType,
    }));
    setLinks(newLinks);
  }, [entities, relations, dimensions.width, dimensions.height]);

  const simulateForces = useCallback(() => {
    setNodes((prevNodes) => {
      const newNodes = prevNodes.map((node) => ({ ...node }));
      const repulsionStrength = 5000;
      const attractionStrength = 0.01;
      const centerX = dimensions.width / 2;
      const centerY = dimensions.height / 2;

      for (let i = 0; i < newNodes.length; i++) {
        for (let j = i + 1; j < newNodes.length; j++) {
          const dx = newNodes[j].x! - newNodes[i].x!;
          const dy = newNodes[j].y! - newNodes[i].y!;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = repulsionStrength / (dist * dist);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          newNodes[i].x! -= fx;
          newNodes[i].y! -= fy;
          newNodes[j].x! += fx;
          newNodes[j].y! += fy;
        }
      }

      links.forEach((link) => {
        const sourceNode = newNodes.find((n) => n.id === link.source);
        const targetNode = newNodes.find((n) => n.id === link.target);
        if (sourceNode && targetNode) {
          const dx = targetNode.x! - sourceNode.x!;
          const dy = targetNode.y! - sourceNode.y!;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = (dist - 100) * attractionStrength;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          sourceNode.x! += fx;
          sourceNode.y! += fy;
          targetNode.x! -= fx;
          targetNode.y! -= fy;
        }
      });

      newNodes.forEach((node) => {
        const toCenterX = centerX - node.x!;
        const toCenterY = centerY - node.y!;
        node.x! += toCenterX * 0.01;
        node.y! += toCenterY * 0.01;
        node.x = Math.max(50, Math.min(dimensions.width - 50, node.x!));
        node.y = Math.max(50, Math.min(dimensions.height - 50, node.y!));
      });

      return newNodes;
    });
  }, [links, dimensions]);

  useEffect(() => {
    const animate = () => {
      simulateForces();
      animationRef.current = requestAnimationFrame(animate);
    };
    if (nodes.length > 0) {
      animationRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [simulateForces, nodes.length]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    links.forEach((link) => {
      const sourceNode = nodes.find((n) => n.id === link.source);
      const targetNode = nodes.find((n) => n.id === link.target);
      if (sourceNode && targetNode && sourceNode.x && sourceNode.y && targetNode.x && targetNode.y) {
        ctx.beginPath();
        ctx.moveTo(sourceNode.x, sourceNode.y);
        ctx.lineTo(targetNode.x, targetNode.y);
        ctx.strokeStyle = '#d9d9d9';
        ctx.lineWidth = 2;
        ctx.stroke();

        const angle = Math.atan2(targetNode.y - sourceNode.y, targetNode.x - sourceNode.x);
        const arrowLength = 10;
        const arrowX = targetNode.x - 30 * Math.cos(angle);
        const arrowY = targetNode.y - 30 * Math.sin(angle);
        ctx.beginPath();
        ctx.moveTo(arrowX, arrowY);
        ctx.lineTo(
          arrowX - arrowLength * Math.cos(angle - Math.PI / 6),
          arrowY - arrowLength * Math.sin(angle - Math.PI / 6)
        );
        ctx.lineTo(
          arrowX - arrowLength * Math.cos(angle + Math.PI / 6),
          arrowY - arrowLength * Math.sin(angle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.fillStyle = '#d9d9d9';
        ctx.fill();

        const midX = (sourceNode.x + targetNode.x) / 2;
        const midY = (sourceNode.y + targetNode.y) / 2;
        ctx.font = '10px Arial';
        ctx.fillStyle = '#595959';
        ctx.textAlign = 'center';
        ctx.fillText(link.relationType, midX, midY - 5);
      }
    });

    nodes.forEach((node) => {
      if (!node.x || !node.y) return;
      const isSelected = selectedEntityId === node.id;
      const radius = 30;

      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI);
      ctx.fillStyle = isSelected ? '#1890ff' : '#bae0ff';
      ctx.fill();
      ctx.strokeStyle = isSelected ? '#096dd9' : '#69c0ff';
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(node.x, node.y, radius - 5, 0, 2 * Math.PI);
      ctx.fillStyle = node.entityType === 'PERSON' ? '#ff7a45' : node.entityType === 'ORG' ? '#52c41a' : '#1890ff';
      ctx.fill();

      ctx.font = '11px Arial';
      ctx.fillStyle = '#262626';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const name = node.name.length > 10 ? node.name.substring(0, 10) + '...' : node.name;
      ctx.fillText(name, node.x, node.y);
    });
  }, [nodes, links, dimensions, selectedEntityId]);

  useEffect(() => {
    draw();
  }, [draw]);

  const getMousePos = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const findNodeAtPosition = (x: number, y: number): GraphNode | undefined => {
    return nodes.find((node) => {
      if (!node.x || !node.y) return false;
      const dx = x - node.x;
      const dy = y - node.y;
      return Math.sqrt(dx * dx + dy * dy) <= 30;
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const pos = getMousePos(e);
    const node = findNodeAtPosition(pos.x, pos.y);
    if (node) {
      setDraggingNode(node);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingNode) return;
    const pos = getMousePos(e);
    setNodes((prevNodes) =>
      prevNodes.map((node) =>
        node.id === draggingNode.id ? { ...node, x: pos.x, y: pos.y } : node
      )
    );
  };

  const handleMouseUp = () => {
    if (draggingNode) {
      const node = nodes.find((n) => n.id === draggingNode.id);
      if (node && node.x && node.y && onNodeDragEnd) {
        const entity = entities.find((e) => e.id === node.id);
        if (entity) {
          onNodeDragEnd(entity, node.x, node.y);
        }
      }
      setDraggingNode(null);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (draggingNode) return;
    const pos = getMousePos(e);
    const node = findNodeAtPosition(pos.x, pos.y);
    if (node && onNodeClick) {
      const entity = entities.find((en) => en.id === node.id);
      if (entity) {
        onNodeClick(entity);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#fafafa',
        border: '1px solid #d9d9d9',
        borderRadius: 4,
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleClick}
        style={{ cursor: draggingNode ? 'grabbing' : 'grab' }}
      />
      {nodes.length === 0 && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: '#8c8c8c',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
          <div>暂无实体数据</div>
          <div style={{ fontSize: 12, marginTop: 8 }}>请添加实体以开始构建知识图谱</div>
        </div>
      )}
    </div>
  );
};

export default GraphCanvas;
