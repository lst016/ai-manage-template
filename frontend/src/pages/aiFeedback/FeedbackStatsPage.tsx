import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, Tag, Spin } from 'antd';
import { LikeOutlined, DislikeOutlined, StarOutlined, RiseOutlined } from '@ant-design/icons';
import { aiFeedbackApi } from '@/api/aiFeedback';
import type { ColumnsType } from 'antd/es/table';

interface FeedbackStats {
  totalFeedbacks: number;
  thumbsUp: number;
  thumbsDown: number;
  neutral: number;
  positiveRate: number;
  averageRating: number;
}

interface FeedbackRecord {
  id: number;
  rating: number;
  feedbackReason: string;
  queryText: string;
  tableName: string;
  createdAt: string;
}

const FeedbackStatsPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<FeedbackStats | null>(null);
  const [feedbacks, setFeedbacks] = useState<FeedbackRecord[]>([]);
  const [pagination, setPagination] = useState({ page: 0, size: 20, total: 0 });

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res: any = await aiFeedbackApi.stats();
      setStats(res.data || res);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeedbacks = async (page = 0) => {
    try {
      const res: any = await aiFeedbackApi.list({ page, size: pagination.size });
      setFeedbacks(res.data?.content || res.data || []);
      setPagination(prev => ({ ...prev, page, total: res.data?.totalElements || res.total || 0 }));
    } catch (error) {
      console.error('Failed to fetch feedbacks:', error);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchFeedbacks();
  }, []);

  const columns: ColumnsType<FeedbackRecord> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 60,
    },
    {
      title: '评分',
      dataIndex: 'rating',
      width: 80,
      render: (rating: number) => {
        const colors: Record<number, string> = { 1: 'red', 2: 'orange', 3: 'gold', 4: 'lime', 5: 'green' };
        return <Tag color={colors[rating] || 'default'}>{rating}星</Tag>;
      },
    },
    {
      title: '评价内容',
      dataIndex: 'feedbackReason',
      ellipsis: true,
    },
    {
      title: '查询内容',
      dataIndex: 'queryText',
      ellipsis: true,
    },
    {
      title: '表名',
      dataIndex: 'tableName',
      width: 100,
    },
    {
      title: '时间',
      dataIndex: 'createdAt',
      width: 160,
      render: (text: string) => text ? new Date(text).toLocaleString() : '-',
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ marginBottom: 24 }}>AI 反馈分析</h2>
      
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="总反馈数"
              value={stats?.totalFeedbacks || 0}
              prefix={<StarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="好评数"
              value={stats?.thumbsUp || 0}
              prefix={<LikeOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="差评数"
              value={stats?.thumbsDown || 0}
              prefix={<DislikeOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="好评率"
              value={stats?.positiveRate || 0}
              suffix="%"
              prefix={<RiseOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      <Card style={{ marginTop: 16 }}>
        <Table
          columns={columns}
          dataSource={feedbacks}
          rowKey="id"
          pagination={{
            current: pagination.page + 1,
            pageSize: pagination.size,
            total: pagination.total,
            onChange: (page) => fetchFeedbacks(page - 1),
          }}
          size="small"
        />
      </Card>
    </div>
  );
};

export default FeedbackStatsPage;