/// <reference types="react-grid-layout" />

import React from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { Spin } from 'antd';

const ResponsiveGridLayout = WidthProvider(Responsive);

export interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
  static?: boolean;
}

export interface DashboardGridProps {
  layouts: LayoutItem[];
  children: React.ReactNode;
  onLayoutChange?: (layouts: LayoutItem[]) => void;
  readOnly?: boolean;
  loading?: boolean;
}

const DashboardGrid: React.FC<DashboardGridProps> = ({
  layouts,
  children,
  onLayoutChange,
  readOnly = false,
  loading = false,
}) => {
  const handleLayoutChange = (currentLayout: LayoutItem[], allLayouts: { [key: string]: LayoutItem[] }) => {
    if (onLayoutChange && !readOnly) {
      onLayoutChange(currentLayout);
    }
  };

  const breakpoints = { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 };
  const cols = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 };

  return (
    <div style={{ position: 'relative', minHeight: 400 }}>
      {loading && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 10,
        }}>
          <Spin size="large" />
        </div>
      )}
      <ResponsiveGridLayout
        className="layout"
        layouts={{ lg: layouts }}
        breakpoints={breakpoints}
        cols={cols}
        rowHeight={80}
        onLayoutChange={handleLayoutChange}
        isDraggable={!readOnly}
        isResizable={!readOnly}
        draggableHandle=".dashboard-drag-handle"
        margin={[16, 16]}
        containerPadding={[0, 0]}
      >
        {children}
      </ResponsiveGridLayout>
    </div>
  );
};

export default DashboardGrid;
