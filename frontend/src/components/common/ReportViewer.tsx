import React from 'react';
import { Card, Typography, Tag, Space, Alert, Button, Dropdown, message } from 'antd';
import { FileTextOutlined, BulbOutlined, LineChartOutlined, DownOutlined, DownloadOutlined, PrinterOutlined } from '@ant-design/icons';
import { reportApi } from '../../api/report';

const { Title, Text, Paragraph } = Typography;

interface ReportViewerProps {
  markdown: string;
  tableName?: string;
  statistics?: Record<string, any>;
  trends?: Record<string, any>;
  suggestions?: string[];
  loading?: boolean;
  filters?: Record<string, any>;
}

const ReportViewer: React.FC<ReportViewerProps> = ({
  markdown,
  tableName,
  statistics,
  trends,
  suggestions,
  loading,
  filters,
}) => {
  // 简单的 Markdown 渲染（实际项目可用 react-markdown）
  const renderMarkdown = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('# ')) {
        return <Title key={i} level={2}>{line.slice(2)}</Title>;
      }
      if (line.startsWith('## ')) {
        return <Title key={i} level={3}>{line.slice(3)}</Title>;
      }
      if (line.startsWith('### ')) {
        return <Title key={i} level={4}>{line.slice(4)}</Title>;
      }
      if (line.startsWith('- ')) {
        return <Paragraph key={i}>• {line.slice(2)}</Paragraph>;
      }
      if (line.startsWith('**') && line.endsWith('**')) {
        return <Text strong key={i}>{line.slice(2, -2)}</Text>;
      }
      if (line.trim() === '') {
        return <br key={i} />;
      }
      return <Paragraph key={i}>{line}</Paragraph>;
    });
  };

  const handleExportMarkdown = () => {
    if (!tableName) {
      message.warning('缺少表名，无法导出');
      return;
    }
    try {
      reportApi.exportMarkdown(tableName, filters);
      message.success('开始导出 Markdown 报告');
    } catch (err) {
      message.error('导出失败');
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const exportMenuItems = [
    {
      key: 'markdown',
      icon: <DownloadOutlined />,
      label: '导出 Markdown',
      onClick: handleExportMarkdown,
    },
    {
      key: 'pdf',
      icon: <PrinterOutlined />,
      label: '打印 / 保存 PDF',
      onClick: handlePrintPdf,
    },
  ];

  const exportDropdown = (
    <Dropdown menu={{ items: exportMenuItems }} trigger={['click']}>
      <Button icon={<DownOutlined />}>
        导出 <DownOutlined />
      </Button>
    </Dropdown>
  );

  return (
    <div className="report-viewer">
      <Card
        loading={loading}
        title={<><FileTextOutlined /> AI 数据分析报告</>}
        extra={tableName ? exportDropdown : null}
        style={{ marginBottom: 16 }}
      >
        {renderMarkdown(markdown)}
      </Card>

      {suggestions && suggestions.length > 0 && (
        <Card
          title={<><BulbOutlined /> 智能建议</>}
          style={{ marginBottom: 16 }}
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            {suggestions.map((s, i) => (
              <Alert key={i} message={s} type="info" showIcon />
            ))}
          </Space>
        </Card>
      )}

      {trends && (
        <Card
          title={<><LineChartOutlined /> 趋势分析</>}
          style={{ marginBottom: 16 }}
        >
          <Space>
            <Tag color={trends.trendType === 'growing' ? 'green' : trends.trendType === 'declining' ? 'red' : 'blue'}>
              {trends.trendType === 'growing' ? '📈 上升' : trends.trendType === 'declining' ? '📉 下降' : '➡️ 稳定'}
            </Tag>
            <Text type="secondary">数据点数: {trends.dataPoints}</Text>
          </Space>
        </Card>
      )}
    </div>
  );
};

export default ReportViewer;
