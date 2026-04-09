import React, { useState, useEffect, useRef } from 'react';
import { Modal, Steps, Button, Space, Typography, message } from 'antd';
import {
  HomeOutlined,
  AppstoreOutlined,
  DashboardOutlined,
  SettingOutlined,
  QuestionCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Text } = Typography;

interface TourStep {
  key: string;
  title: string;
  content: React.ReactNode;
  target?: string;
  icon?: React.ReactNode;
}

interface OnboardingTourProps {
  open?: boolean;
  onComplete?: () => void;
  onSkip?: () => void;
}

const STORAGE_KEY = 'ai-manage-onboarding-completed';

const defaultSteps: TourStep[] = [
  {
    key: 'welcome',
    title: '欢迎使用 AI 管理系统',
    icon: <HomeOutlined />,
    content: (
      <div>
        <p>欢迎使用 AI 管理系统！</p>
        <p>本系统提供完整的数据管理、AI 任务调度、工作流编排等功能。</p>
        <Text type="secondary">点击下一步了解主要功能区域。</Text>
      </div>
    ),
  },
  {
    key: 'sidebar',
    title: '功能导航',
    icon: <AppstoreOutlined />,
    content: (
      <div>
        <p>左侧导航栏包含所有功能入口：</p>
        <ul style={{ paddingLeft: 16, margin: '8px 0' }}>
          <li><b>首页</b> - 系统概览和快捷入口</li>
          <li><b>仪表盘</b> - 自定义数据可视化</li>
          <li><b>配置管理</b> - 数据源、表关联、插件</li>
          <li><b>运维中心</b> - 定时任务、备份、健康检查</li>
          <li><b>系统管理</b> - 租户、角色、部门、用户</li>
        </ul>
      </div>
    ),
  },
  {
    key: 'dashboard',
    title: '仪表盘',
    icon: <DashboardOutlined />,
    content: (
      <div>
        <p>仪表盘功能允许您：</p>
        <ul style={{ paddingLeft: 16, margin: '8px 0' }}>
          <li>创建多个自定义仪表盘</li>
          <li>拖拽添加图表卡片</li>
          <li>配置数据源和刷新频率</li>
          <li>支持 ECharts 多种图表类型</li>
        </ul>
      </div>
    ),
  },
  {
    key: 'ai-task',
    title: 'AI 任务管理',
    icon: <SettingOutlined />,
    content: (
      <div>
        <p>AI 任务功能包括：</p>
        <ul style={{ paddingLeft: 16, margin: '8px 0' }}>
          <li>创建和调度 AI 分析任务</li>
          <li>监控任务执行状态</li>
          <li>查看历史执行记录</li>
          <li>配置任务重试策略</li>
        </ul>
      </div>
    ),
  },
  {
    key: 'help',
    title: '获取帮助',
    icon: <QuestionCircleOutlined />,
    content: (
      <div>
        <p>如需帮助，您可以：</p>
        <ul style={{ paddingLeft: 16, margin: '8px 0' }}>
          <li>点击右下角反馈按钮提交问题</li>
          <li>查看系统文档了解详细功能</li>
          <li>使用命令面板（Ctrl+K）快速导航</li>
        </ul>
        <Text type="secondary">按 <kbd>Ctrl</kbd>+<kbd>K</kbd> 可快速打开命令面板。</Text>
      </div>
    ),
  },
];

function OnboardingTour({ open, onComplete, onSkip }: OnboardingTourProps) {
  const [visible, setVisible] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    // 检查是否已完成过引导
    const completed = localStorage.getItem(STORAGE_KEY);
    if (!completed && open !== false) {
      setVisible(true);
    }
  }, [open]);

  const handleComplete = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    setVisible(false);
    message.success('引导完成，祝您使用愉快！');
    onComplete?.();
  };

  const handleSkip = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    setVisible(false);
    onSkip?.();
  };

  const handleNext = () => {
    if (currentStep < defaultSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const step = defaultSteps[currentStep];

  return (
    <Modal
      title={
        <Space>
          {step.icon}
          <span>{step.title}</span>
        </Space>
      }
      open={visible}
      onCancel={handleSkip}
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button onClick={handleSkip}>跳过引导</Button>
          <Space>
            {currentStep > 0 && <Button onClick={handlePrev}>上一步</Button>}
            <Button type="primary" onClick={handleNext}>
              {currentStep < defaultSteps.length - 1 ? '下一步' : '完成'}
            </Button>
          </Space>
        </div>
      }
      width={520}
      centered
    >
      <Steps
        current={currentStep}
        items={defaultSteps.map((s) => ({
          key: s.key,
          title: s.title,
          icon: s.icon,
        }))}
        style={{ marginBottom: 24 }}
      />

      <div style={{ minHeight: 120, padding: '8px 0' }}>
        {step.content}
      </div>
    </Modal>
  );
}

// 导出重新显示引导的方法
export function resetOnboarding() {
  localStorage.removeItem(STORAGE_KEY);
}

export default OnboardingTour;
