import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Progress, List, Spin } from 'antd';
import { aiFeedbackApi, FeedbackStats } from '../../api/aiFeedback';

const FeedbackDashboard: React.FC = () => {
  const [stats, setStats] = useState<FeedbackStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await aiFeedbackApi.stats();
      setStats(res as FeedbackStats);
    } catch (err) {
      console.error('Failed to load stats', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spin />;
  if (!stats) return null;

  const accuracyData = [
    { label: '👍 好评', value: stats.positiveCount || 0 },
    { label: '👎 差评', value: stats.negativeCount || 0 },
  ];

  const tableUsageData = (stats.tableUsage || []).map((t: { tableName: string; count: number }) => ({
    table: t.tableName,
    count: Number(t.count),
  }));

  // Simple bar chart using divs
  const maxCount = Math.max(...tableUsageData.map((d: { count: number }) => d.count), 1);

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ marginBottom: 24 }}>AI 反馈分析</h2>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic title="总反馈数" value={stats.totalFeedback || 0} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="好评数" value={stats.positiveCount || 0} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="差评数" value={stats.negativeCount || 0} valueStyle={{ color: '#ff4d4f' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="平均响应时间" value={Math.round(stats.avgExecutionTimeMs || 0)} suffix="ms" />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Card title="AI 准确率">
            <Progress
              percent={Math.round(stats.accuracy || 0)}
              strokeColor="#52c41a"
              format={(p) => `${p}% 好评率`}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="反馈分布">
            <List
              size="small"
              dataSource={accuracyData}
              renderItem={(item: { label: string; value: number }) => (
                <List.Item>
                  <span>{item.label}</span>
                  <span>{item.value}</span>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Card title="各表使用频率">
            {tableUsageData.length > 0 ? (
              <div style={{ height: 300, overflow: 'auto' }}>
                {tableUsageData.map((item: { table: string; count: number }) => (
                  <div key={item.table} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span>{item.table}</span>
                      <span>{item.count}</span>
                    </div>
                    <div style={{ background: '#f0f0f0', borderRadius: 4, height: 20, overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${(item.count / maxCount) * 100}%`,
                          height: '100%',
                          background: '#1677ff',
                          borderRadius: 4,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#999', padding: 40 }}>暂无数据</div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default FeedbackDashboard;
