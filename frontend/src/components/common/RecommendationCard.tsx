import React from 'react';
import { Card, Tag, Typography } from 'antd';
import { recommendationApi, Recommendation } from '../../api/recommendation';

const { Text } = Typography;

interface RecommendationCardProps {
  recommendation: Recommendation;
  onClick?: () => void;
}

const RecommendationCard: React.FC<RecommendationCardProps> = ({ recommendation, onClick }) => {
  const typeColors: Record<string, string> = {
    TABLE: 'blue',
    QUERY: 'green',
    WORKFLOW: 'purple',
    GUIDANCE: 'orange',
  };

  const typeLabels: Record<string, string> = {
    TABLE: '📊 数据表',
    QUERY: '🔍 查询',
    WORKFLOW: '⚙️ 工作流',
    GUIDANCE: '🎯 新手引导',
  };

  const handleClick = async () => {
    try {
      await recommendationApi.click({
        recommendType: recommendation.type,
        recommendItem: recommendation.item,
        context: recommendation.description,
      });
    } catch (err) {
      // ignore
    }
    onClick?.();
  };

  return (
    <Card
      size="small"
      hoverable
      onClick={handleClick}
      style={{ marginBottom: 8 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <Tag color={typeColors[recommendation.type]}>{typeLabels[recommendation.type]}</Tag>
          <div style={{ fontWeight: 500, marginTop: 4 }}>{recommendation.title}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>{recommendation.description}</Text>
        </div>
        <Text type="secondary" style={{ fontSize: 11 }}>
          {Math.round(recommendation.score * 100)}% 匹配
        </Text>
      </div>
    </Card>
  );
};

export default RecommendationCard;
