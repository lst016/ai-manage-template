import React, { useState } from 'react';
import { Card, Steps, Button, Upload, Table, Select, Space, message, Spin, Alert } from 'antd';
import { UploadOutlined, RobotOutlined, CheckCircleOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { importApi, ImportPreview } from '@/api/import';
import MappingEditor from '@/components/common/MappingEditor';

const { Option } = Select;

const tableOptions = [
  { value: 'sys_user', label: '用户表 (sys_user)' },
  { value: 'sys_audit_log', label: '审计日志 (sys_audit_log)' },
  { value: 'page_config', label: '页面配置 (page_config)' },
];

const ImportPage: React.FC = () => {
  const [step, setStep] = useState(0);
  const [taskId, setTaskId] = useState<number | null>(null);
  const [taskName, setTaskName] = useState('');
  const [tableName, setTableName] = useState('sys_user');
  const [, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleCreateTask = async () => {
    if (!taskName.trim()) {
      message.warning('请输入任务名称');
      return;
    }
    setLoading(true);
    try {
      const res = await importApi.createTask({ taskName, tableName });
      if (res.data.success) {
        setTaskId(res.data.data.id);
        setStep(1);
        message.success('任务创建成功');
      }
    } catch {
      message.error('创建任务失败');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (uploadFile: File) => {
    if (!taskId) return;
    setLoading(true);
    try {
      const res = await importApi.uploadFile(taskId, uploadFile);
      if (res.data.success) {
        setFile(uploadFile);
        const previewRes = await importApi.preview(taskId);
        if (previewRes.data.success) {
          setPreview(previewRes.data.data);
          const mappingRes = await importApi.aiMapping(taskId);
          if (mappingRes.data.success) {
            setMapping(mappingRes.data.data);
          }
          setStep(2);
        }
        message.success('文件上传成功');
      }
    } catch {
      message.error('上传失败');
    } finally {
      setLoading(false);
    }
    return false;
  };

  const handleExecute = async () => {
    if (!taskId) return;
    setLoading(true);
    try {
      const res = await importApi.execute(taskId, mapping);
      if (res.data.success) {
        message.success('导入任务已启动');
        setStep(3);
      }
    } catch {
      message.error('启动导入失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <Card title="📥 数据导入工具">
        <Steps
          current={step}
          items={[
            { title: '创建任务', icon: <UploadOutlined /> },
            { title: '上传文件', icon: <UploadOutlined /> },
            { title: '映射配置', icon: <RobotOutlined /> },
            { title: '执行导入', icon: <PlayCircleOutlined /> },
          ]}
          style={{ marginBottom: 32 }}
        />

        {step === 0 && (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <div>
              <label style={{ display: 'block', marginBottom: 8 }}>任务名称</label>
              <input
                value={taskName}
                onChange={e => setTaskName(e.target.value)}
                placeholder="例如：用户数据导入-20260407"
                style={{ width: 400, padding: '8px 12px', border: '1px solid #d9d9d9', borderRadius: 6 }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8 }}>目标表</label>
              <Select value={tableName} onChange={setTableName} style={{ width: 300 }}>
                {tableOptions.map(opt => (
                  <Option key={opt.value} value={opt.value}>{opt.label}</Option>
                ))}
              </Select>
            </div>
            <Button type="primary" onClick={handleCreateTask} loading={loading}>
              下一步：上传文件
            </Button>
          </Space>
        )}

        {step === 1 && (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Alert type="info" message={`任务ID: ${taskId}，请上传 CSV 或 Excel 文件`} showIcon />
            <Upload
              accept=".csv,.xlsx,.xls"
              beforeUpload={handleUpload}
              showUploadList={false}
            >
              <Button icon={<UploadOutlined />}>选择 CSV/Excel 文件</Button>
            </Upload>
            <Spin spinning={loading} tip="上传中..." />
          </Space>
        )}

        {step === 2 && preview && (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Alert
              type="success"
              message={<><RobotOutlined /> AI 已自动分析文件并推荐列映射</>}
              showIcon
            />
            <MappingEditor
              headers={preview.headers}
              mapping={mapping}
              onChange={setMapping}
            />
            <Table
              dataSource={preview.rows.slice(0, 5).map((row, i) => {
                const obj: Record<string, string> = { key: String(i) };
                preview.headers.forEach((h, idx) => { obj[h] = row[idx] || ''; });
                return obj;
              })}
              columns={preview.headers.map(h => ({ title: h, dataIndex: h, key: h }))}
              size="small"
              pagination={false}
              title={() => '数据预览（前5行）'}
              style={{ marginBottom: 16 }}
            />
            <Button type="primary" onClick={handleExecute} loading={loading}>
              执行导入
            </Button>
          </Space>
        )}

        {step === 3 && (
          <Alert
            type="success"
            message={<><CheckCircleOutlined /> 导入任务已在后台执行</>}
            description="导入完成后可在任务列表查看结果"
            showIcon
          />
        )}
      </Card>
    </div>
  );
};

export default ImportPage;
