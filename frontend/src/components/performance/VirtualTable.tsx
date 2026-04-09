import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Table, Spin } from 'antd';
import type { TableProps } from 'antd';

interface VirtualTableProps<T> extends Omit<TableProps<T>, 'scroll'> {
  virtualScroll?: boolean;
  rowHeight?: number;
  visibleHeight?: number;
}

function VirtualTable<T extends object>({
  virtualScroll = true,
  rowHeight = 54,
  visibleHeight = 600,
  dataSource,
  ...props
}: VirtualTableProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - 5);
  const endIndex = Math.min(
    dataSource?.length || 0,
    Math.ceil((scrollTop + visibleHeight) / rowHeight) + 5
  );
  const visibleData = dataSource?.slice(startIndex, endIndex) || [];

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    setScrollTop(container.scrollTop);
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ height: visibleHeight, overflow: 'auto' }}
      onScroll={handleScroll}
    >
      <div style={{ height: (dataSource?.length || 0) * rowHeight, position: 'relative' }}>
        <div style={{ position: 'absolute', top: startIndex * rowHeight, width: '100%' }}>
          <Table
            {...props}
            dataSource={visibleData}
            scroll={{ y: visibleHeight }}
            pagination={false}
            size="small"
          />
        </div>
      </div>
    </div>
  );
}

export default VirtualTable;