import React from 'react';
import { Tag } from 'antd';

export type SensitivityLevel = 'public' | 'internal' | 'confidential' | 'secret';

interface SensitivityBadgeProps {
  level: SensitivityLevel;
  size?: 'small' | 'default';
}

const sensitivityConfig: Record<SensitivityLevel, { color: string; text: string }> = {
  public: { color: 'green', text: '公开' },
  internal: { color: 'cyan', text: '内部' },
  confidential: { color: 'orange', text: '机密' },
  secret: { color: 'red', text: '绝密' },
};

export default function SensitivityBadge({ level, size = 'default' }: SensitivityBadgeProps) {
  const config = sensitivityConfig[level] || { color: 'default', text: level };

  return (
    <Tag color={config.color} style={{ fontSize: size === 'small' ? 12 : 14 }}>
      {config.text}
    </Tag>
  );
}
