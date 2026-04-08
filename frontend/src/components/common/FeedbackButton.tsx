import React, { useState } from 'react';
import { Button, message } from 'antd';
import { aiFeedbackApi } from '../../api/aiFeedback';

interface FeedbackButtonProps {
  queryText?: string;
  generatedSql?: string;
  tableName?: string;
  executionTimeMs?: number;
  resultCount?: number;
  onFeedbackSent?: () => void;
}

const FeedbackButton: React.FC<FeedbackButtonProps> = ({
  queryText,
  generatedSql,
  tableName,
  executionTimeMs,
  resultCount,
  onFeedbackSent,
}) => {
  const [loading, setLoading] = useState(false);

  const handleFeedback = async (rating: number) => {
    setLoading(true);
    try {
      await aiFeedbackApi.submit({
        queryText,
        generatedSql,
        rating,
        tableName,
        executionTimeMs,
        resultCount,
      });
      message.success(rating === 5 ? '感谢您的好评！' : '感谢您的反馈，我们会改进');
      onFeedbackSent?.();
    } catch (err) {
      message.error('提交失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ color: '#888', fontSize: 12 }}>觉得这个结果如何？</span>
      <Button
        size="small"
        onClick={() => handleFeedback(5)}
        loading={loading}
        style={{ color: '#52c41a' }}
      >
        👍 有帮助
      </Button>
      <Button
        size="small"
        onClick={() => handleFeedback(1)}
        loading={loading}
        style={{ color: '#ff4d4f' }}
      >
        👎 待改进
      </Button>
    </div>
  );
};

export default FeedbackButton;
