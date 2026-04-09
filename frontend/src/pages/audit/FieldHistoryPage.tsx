import React, { useState, useEffect } from 'react';
import { Card, Table, Input, Button, Space, DatePicker, Select, Tag, message } from 'antd';
import { fieldHistoryApi } from '../../api/fieldHistory';
import moment from 'moment';

const { RangePicker } = DatePicker;
const { Option } = Select;

interface FieldHistoryItem {
  id: number;
  tableName: string;
  recordId: number;
  fieldName: string;
  oldValue: string;
  newValue: string;
  changeType: string;
  changedBy: string;
  changedAt: string;
}

export default function FieldHistoryPage() {
  const [data, setData] = useState<FieldHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [tableName, setTableName] = useState<string>('');
  const [recordId, setRecordId] = useState<string>('');
  const [changeType, setChangeType] = useState<string>('');
  const [page, setPage] = useState(1);
  const [size] = useState(20);
  const [total, setTotal] = useState(0);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fieldHistoryApi.list({
        tableName: tableName || undefined,
        recordId: recordId ? Number(recordId) : undefined,
        page,
        size,
      });
      setData(res.data?.content || res.data || []);
      setTotal(res.data?.totalElements || 0);
    } catch (e) {
      message.error('加载字段历史失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page]);

  const handleSearch = () => {
    setPage(1);
    loadData();
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 70 },
    { title: '表名', dataIndex: 'tableName', key: 'tableName', width: 150 },
    { title: '记录ID', dataIndex: 'recordId', key: 'recordId', width: 80 },
    { title: '字段名', dataIndex: 'fieldName', key: 'fieldName', width: 120 },
    { title: '旧值', dataIndex: 'oldValue', key: 'oldValue', ellipsis: true },
    { title: '新值', dataIndex: 'newValue', key: 'newValue', ellipsis: true },
    {
      title: '变更类型',
      dataIndex: 'changeType',
      key: 'changeType',
      width: 100,
      render: (v: string) => {
        const colorMap: Record<string, string> = {
          INSERT: 'green',
          UPDATE: 'blue',
          DELETE: 'red',
        };
        return <Tag color={colorMap[v] || 'default'}>{v}</Tag>;
      },
    },
    { title: '变更人', dataIndex: 'changedBy', key: 'changedBy', width: 120 },
    {
      title: '变更时间',
      dataIndex: 'changedAt',
      key: 'changedAt',
      width: 170,
      render: (v: string) => (v ? moment(v).format('YYYY-MM-DD HH:mm:ss') : '-'),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="表名"
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            style={{ width: 180 }}
            allowClear
          />
          <Input
            placeholder="记录ID"
            value={recordId}
            onChange={(e) => setRecordId(e.target.value)}
            style={{ width: 120 }}
            allowClear
          />
          <Select
            placeholder="变更类型"
            value={changeType}
            onChange={setChangeType}
            allowClear
            style={{ width: 140 }}
          >
            <Option value="INSERT">INSERT</Option>
            <Option value="UPDATE">UPDATE</Option>
            <Option value="DELETE">DELETE</Option>
          </Select>
          <Button type="primary" onClick={handleSearch}>
            查询
          </Button>
          <Button onClick={() => { setTableName(''); setRecordId(''); setChangeType(''); setPage(1); loadData(); }}>
            重置
          </Button>
        </Space>
      </Card>

      <Card>
        <Table
          dataSource={data}
          loading={loading}
          rowKey="id"
          columns={columns}
          pagination={{
            total,
            current: page,
            pageSize: size,
            onChange: (p) => setPage(p),
            showTotal: (t) => `共 ${t} 条`,
          }}
        />
      </Card>
    </div>
  );
}
