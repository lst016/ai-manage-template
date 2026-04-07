import { useState, useEffect } from 'react';
import { Table, Button, Space, Popconfirm, message } from 'antd';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { dashboardApi, Dashboard } from '@/api/dashboard';
import { definePageMeta } from '@/hooks';

definePageMeta({
  path: '/dashboard/list',
  title: '仪表盘列表',
  icon: '📊',
  parent: 'data',
  i18n: {
    zh: { title: '仪表盘列表' },
    en: { title: 'Dashboard List' },
  },
});

export default function DashboardListPage() {
  const navigate = useNavigate();
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDashboards();
  }, []);

  const loadDashboards = async () => {
    setLoading(true);
    try {
      const res = await dashboardApi.list();
      if (res.data) setDashboards(res.data);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    await dashboardApi.delete(id);
    message.success('删除成功');
    loadDashboards();
  };

  const columns = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, record: Dashboard) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/dashboard/view/${record.id}`)}
          >
            预览
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => navigate(`/dashboard/builder?dashboardId=${record.id}`)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除?"
            onConfirm={() => record.id && handleDelete(record.id)}
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/dashboard/builder')}
        >
          新建仪表盘
        </Button>
      </div>
      <Table
        columns={columns}
        dataSource={dashboards}
        rowKey="id"
        loading={loading}
      />
    </div>
  );
}
