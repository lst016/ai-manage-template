import { useState, useEffect } from 'react';
import { Card, Table, Spin, Empty } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { DashboardCard, dashboardApi } from '@/api/dashboard';

interface Props {
  card: DashboardCard;
}

export default function DataTableCard({ card }: Props) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [columns, setColumns] = useState<ColumnsType<any>>([]);

  useEffect(() => {
    loadTableData();
  }, [card]);

  const loadTableData = async () => {
    if (!card.queryConfig) return;
    try {
      setLoading(true);
      const config = card.queryConfig;
      if (config.datasourceId && config.query) {
        const res = await dashboardApi.query(config.dashboardId || 0, config.query);
        if (res.data) {
          const { columns: cols, rows } = res.data;
          setData(rows || []);
          setColumns((cols || []).map((col: string) => ({
            title: col,
            dataIndex: col,
            key: col,
          })));
        }
      }
    } catch (e) {
      console.error('Table data load failed', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      title={card.title}
      size="small"
      extra={<span className="card-drag-handle" style={{ cursor: 'move' }}>⋮⋮</span>}
    >
      <Spin spinning={loading}>
        {data.length > 0 ? (
          <Table
            columns={columns}
            dataSource={data}
            size="small"
            pagination={{ pageSize: 5 }}
            scroll={{ y: 150 }}
          />
        ) : (
          <Empty description="暂无数据" />
        )}
      </Spin>
    </Card>
  );
}
