import React, { useEffect, useState } from 'react';
import { Card, Spin, Empty, Badge } from 'antd';
import RecommendationCard from './RecommendationCard';
import { recommendationApi, Recommendation } from '@/api/recommendation';

interface RecommendationListProps {
  userId?: number;
  context?: string;
  type?: string;
  limit?: number;
  onItemClick?: (recommendation: Recommendation) => void;
}

const RecommendationList: React.FC<RecommendationListProps> = ({
  userId,
  context,
  type,
  limit = 10,
  onItemClick,
}) => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRecommendations();
  }, [userId, context, type, limit]);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res: any = await recommendationApi.list({ userId, context });
      let list: Recommendation[] = res.data?.list || res.data || res.list || [];
      if (type) {
        list = list.filter((r) => r.type === type);
      }
      if (limit) {
        list = list.slice(0, limit);
      }
      setRecommendations(list);
    } catch (err: any) {
      console.error('Failed to fetch recommendations:', err);
      setError(err?.message || '加载推荐失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card size="small">
        <div style={{ textAlign: 'center', padding: 20 }}>
          <Spin size="small" />
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card size="small">
        <div style={{ textAlign: 'center', color: '#ff4d4f', padding: 20 }}>
          {error}
        </div>
      </Card>
    );
  }

  if (recommendations.length === 0) {
    return (
      <Card size="small">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="暂无推荐内容"
          style={{ margin: 0 }}
        />
      </Card>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Badge.Ribbon text={`${recommendations.length} 条推荐`} color="blue">
        <Card title="智能推荐" size="small">
          {recommendations.map((rec) => (
            <RecommendationCard
              key={rec.item}
              recommendation={rec}
              onClick={() => onItemClick?.(rec)}
            />
          ))}
        </Card>
      </Badge.Ribbon>
    </div>
  );
};

export default RecommendationList;
