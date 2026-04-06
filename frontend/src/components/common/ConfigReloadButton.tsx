import React from 'react';
import { Button, Tooltip } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { useConfigReload } from '@/hooks/useConfigReload';

export const ConfigReloadButton: React.FC = () => {
  const { loading, reloadConfig } = useConfigReload();

  return (
    <Tooltip title="刷新配置（清除缓存）">
      <Button
        type="text"
        icon={<ReloadOutlined spin={loading} />}
        onClick={reloadConfig}
        loading={loading}
      >
        刷新配置
      </Button>
    </Tooltip>
  );
};
