import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Spin } from 'antd';
import RecommendationCard from '../../components/common/RecommendationCard';
import { recommendationApi, Recommendation } from '../../api/recommendation';

const RecommendationPage: React.FC = () => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    try {
      const res = await recommendationApi.list();
      setRecommendations(res.list || []);
    } catch (err) {
      console.error('Failed to load recommendations', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spin />;

  const grouped = recommendations.reduce((acc, rec) => {
    if (!acc[rec.type]) acc[rec.type] = [];
    acc[rec.type].push(rec);
    return acc;
  }, {} as Record<string, Recommendation[]>);

  const typeLabels: Record<string, string> = {
    TABLE: '📊 数据表',
    QUERY: '🔍 查询',
    WORKFLOW: '⚙️ 工作流',
    GUIDANCE: '🎯 新手引导',
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ marginBottom: 24 }}>智能推荐</h2>
      <Row gutter={[16, 16]}>
        {Object.entries(grouped).map(([type, recs]) => (
          <Col span={12} key={type}>
            <Card title={typeLabels[type] || type}>
              {recs.map((rec) => (
                <RecommendationCard key={rec.item} recommendation={rec} />
              ))}
            </Card>
          </Col>
        ))}
      </Row>
      {recommendations.length === 0 && (
        <div style={{ textAlign: 'center', color: '#999', padding: 60 }}>
          暂无推荐内容
        </div>
      )}
    </div>
  );
};

export default RecommendationPage;
