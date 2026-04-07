import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Select, Button, Space, Spin, Typography, Tag } from 'antd';
import { DashboardOutlined, FileTextOutlined, LineChartOutlined, BulbOutlined } from '@ant-design/icons';
import { reportApi } from '@/api/report';
import ReportViewer from '@/components/common/ReportViewer';

const { Title, Text } = Typography;
const { Option } = Select;

const DashboardPage: React.FC = () => {
  const [tableName, setTableName] = useState<string>('sys_user');
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const tableOptions = [
    { value: 'sys_user', label: '用户表 (sys_user)' },
    { value: 'sys_audit_log', label: '审计日志 (sys_audit_log)' },
    { value: 'page_config', label: '页面配置 (page_config)' },
  ];

  const generateReport = async () => {
    setLoading(true);
    try {
      const res = await reportApi.generate({ tableName });
      if (res.data.success) {
        setReport(res.data.data);
      }
    } catch (e) {
      console.error('生成报告失败', e);
    } finally {
      setLoading(false);
    }
  };

  // 自动生成报告
  useEffect(() => {
    generateReport();
  }, []);

  return (
    <div className="dashboard-page" style={{ padding: 24 }}>
      <Card
        title={<><DashboardOutlined /> 智能数据分析仪表盘</>}
        extra={
          <Space>
            <Select value={tableName} onChange={setTableName} style={{ width: 200 }}>
              {tableOptions.map(opt => (
                <Option key={opt.value} value={opt.value}>{opt.label}</Option>
              ))}
            </Select>
            <Button type="primary" onClick={generateReport} loading={loading}>
              重新生成报告
            </Button>
          </Space>
        }
      >
        {report ? (
          <ReportViewer
            markdown={report.markdown}
            statistics={report.statistics}
            trends={report.trends}
            suggestions={report.suggestions}
            loading={loading}
          />
        ) : (
          <div style={{ textAlign: 'center', padding: 48 }}>
            <Spin size="large" />
            <Text type="secondary" style={{ display: 'block', marginTop: 16 }}>
              正在生成报告...
            </Text>
          </div>
        )}
      </Card>
    </div>
  );
};

export default DashboardPage;
