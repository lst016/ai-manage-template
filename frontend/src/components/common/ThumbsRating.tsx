import { useState } from 'react';
import { Rate, Tooltip } from 'antd';
import { LikeOutlined, DislikeOutlined } from '@ant-design/icons';
import { submitFeedback } from '@/api/aiFeedback';

interface ThumbsRatingProps {
  queryId?: number;
  tableName?: string;
  onFeedbackSubmit?: (rating: number) => void;
}

const ThumbsRating: React.FC<ThumbsRatingProps> = ({ 
  queryId, 
  tableName, 
  onFeedbackSubmit 
}) => {
  const [rating, setRating] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  const handleRate = async (value: number) => {
    setLoading(true);
    try {
      await submitFeedback({
        rating: value,
        queryParams: tableName ? JSON.stringify({ tableName }) : undefined,
      });
      setRating(value);
      onFeedbackSubmit?.(value);
    } catch (error) {
      console.error('Failed to submit feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  // 使用 Rate 组件实现 thumbs up/down
  return (
    <div className="thumbs-rating" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <Rate
        count={2}
        value={rating}
        onChange={handleRate}
        disabled={loading}
        style={{ 
          fontSize: 18,
          color: rating === 1 ? '#ff4d4f' : rating === 2 ? '#52c41a' : '#999'
        }}
        character={({ index }) => {
          if (index === 0) {
            return <Tooltip title="不满意"><DislikeOutlined /></Tooltip>;
          }
          return <Tooltip title="满意"><LikeOutlined /></Tooltip>;
        }}
      />
    </div>
  );
};

export default ThumbsRating;