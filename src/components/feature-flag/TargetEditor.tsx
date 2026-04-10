import {Button, Form, Input, InputNumber, Popconfirm, Select, Space, Switch, Table, message} from 'antd'
import type {ColumnsType} from 'antd/es/table'
import type {FlagTarget} from '@/api/featureFlag'

const targetTypeOptions = [
  {label: 'USER', value: 'USER'},
  {label: 'USER_LIST', value: 'USER_LIST'},
  {label: 'IP', value: 'IP'},
  {label: 'IP_RANGE', value: 'IP_RANGE'},
  {label: 'PERCENTAGE', value: 'PERCENTAGE'},
]

interface TargetEditorProps {
  targets: FlagTarget[]
  loading?: boolean
  creating?: boolean
  onCreate: (target: FlagTarget) => Promise<void>
  onDelete: (targetId: number) => Promise<void>
}

export default function TargetEditor({targets, loading, creating, onCreate, onDelete}: TargetEditorProps) {
  const [form] = Form.useForm<FlagTarget>()

  const handleCreate = async (values: FlagTarget) => {
    try {
      await onCreate(values)
      form.resetFields()
      form.setFieldsValue({enabled: true, rolloutOrder: 0, targetValue: 'true'})
      message.success('目标规则已添加')
    } catch {
      message.error('添加目标规则失败')
    }
  }

  const columns: ColumnsType<FlagTarget> = [
    {title: '类型', dataIndex: 'targetType', key: 'targetType', width: 120},
    {title: '匹配键', dataIndex: 'targetKey', key: 'targetKey'},
    {title: '返回值', dataIndex: 'targetValue', key: 'targetValue', width: 120},
    {title: '顺序', dataIndex: 'rolloutOrder', key: 'rolloutOrder', width: 90},
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 90,
      render: (enabled: boolean | undefined) => <Switch checked={enabled} disabled size="small" />,
    },
    {title: '描述', dataIndex: 'description', key: 'description'},
    {
      title: '操作',
      key: 'action',
      width: 90,
      render: (_, record) => (
        <Popconfirm
          title="确认删除该目标规则？"
          onConfirm={() => record.id ? onDelete(record.id) : Promise.resolve()}
        >
          <Button type="link" danger size="small">删除</Button>
        </Popconfirm>
      ),
    },
  ]

  return (
    <Space direction="vertical" size={16} style={{width: '100%'}}>
      <Form<FlagTarget>
        form={form}
        layout="vertical"
        onFinish={handleCreate}
        initialValues={{enabled: true, rolloutOrder: 0, targetValue: 'true'}}
      >
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12}}>
          <Form.Item name="targetType" label="类型" rules={[{required: true, message: '请选择类型'}]}>
            <Select options={targetTypeOptions} />
          </Form.Item>
          <Form.Item name="targetKey" label="匹配键" rules={[{required: true, message: '请输入匹配键'}]}>
            <Input placeholder="userId / IP 前缀 / 逗号分隔用户列表" />
          </Form.Item>
          <Form.Item name="targetValue" label="返回值" rules={[{required: true, message: '请输入返回值'}]}>
            <Input placeholder="true / false / treatment" />
          </Form.Item>
          <Form.Item name="rolloutOrder" label="顺序">
            <InputNumber style={{width: '100%'}} min={0} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input placeholder="命中特殊人群时的说明" />
          </Form.Item>
          <Form.Item name="enabled" label="启用" valuePropName="checked">
            <Switch />
          </Form.Item>
        </div>
        <Button type="primary" htmlType="submit" loading={creating}>添加目标规则</Button>
      </Form>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={targets}
        loading={loading}
        pagination={false}
        locale={{emptyText: '暂无目标规则'}}
      />
    </Space>
  )
}
