import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import { systemApi } from '@/api/system';

export interface ConfigReloadState {
  loading: boolean;
  lastReloadTime: number | null;
  configVersion: string;
}

export function useConfigReload() {
  const [state, setState] = useState<ConfigReloadState>({
    loading: false,
    lastReloadTime: null,
    configVersion: localStorage.getItem('config_version') || '1.0.0',
  });

  const reloadConfig = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true }));
    try {
      // 清除本地缓存
      systemApi.clearLocalCache();

      // 通知后端刷新配置（如果需要）
      // await configApi.refresh();

      const newVersion = Date.now().toString();
      localStorage.setItem('config_version', newVersion);

      setState(prev => ({
        ...prev,
        loading: false,
        lastReloadTime: Date.now(),
        configVersion: newVersion,
      }));

      message.success('配置已刷新');
      return true;
    } catch (error) {
      setState(prev => ({ ...prev, loading: false }));
      message.error('配置刷新失败');
      return false;
    }
  }, []);

  // 监听配置更新通知（可选，通过 WebSocket）
  useEffect(() => {
    const handleConfigUpdate = (event: CustomEvent) => {
      const { version } = event.detail || {};
      if (version && version !== state.configVersion) {
        message.info('检测到配置更新，点击刷新生效');
      }
    };

    window.addEventListener('config:updated', handleConfigUpdate as EventListener);
    return () => {
      window.removeEventListener('config:updated', handleConfigUpdate as EventListener);
    };
  }, [state.configVersion]);

  return {
    ...state,
    reloadConfig,
  };
}
