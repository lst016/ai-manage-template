import React, { useState } from 'react'
import { Form, Input, Select, DatePicker, Button, Card, Space, Row, Col, Divider, InputNumber } from 'antd'
import { SaveOutlined, CloseOutlined } from '@ant-design/icons'
import type { Incident, IncidentSeverity, IncidentStatus } from '../../api/incident'

const { TextArea } = Input
const { RangePicker } = DatePicker

interface IncidentFormProps {
  initialValues?: Partial<Incident>
  onSubmit: (values: Incident) => void
  onCancel: () => void
  loading?: boolean
  mode?: 'create' | 'edit'
}

const severityOptions: { value: IncidentSeverity; label: string; color: string }[] = [
  { value: 'P1', label: 'P1 - 紧急', color: 'red' },
  { value: 'P2', label: 'P2 - 高', color: 'orange' },
  { value: 'P3', label: 'P3 - 中', color: 'blue' },
  { value: 'P4', label: 'P4 - 低', color: 'green' }
]

const statusOptions: { value: IncidentStatus; label: string }[] = [
  { value: 'triggered', label: '已触发' },
  { value: 'investigating', label: '调查中' },
  { value: 'identified', label: '已定位' },
  { value: 'monitoring', label: '监控中' },
  { value: 'resolved', label: '已解决' },
  { value: 'closed', label: '已关闭' }
]

export default function IncidentForm({
  initialValues,
  onSubmit,
  onCancel,
  loading = false,
  mode = 'create'
}: IncidentFormProps) {
  const [form] = Form.useForm()
  const [selectedSeverity, setSelectedSeverity] = useState<IncidentSeverity>(initialValues?.severity || 'P3')

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      const startTime = values.timeRange?.[0]?.format('YYYY-MM-DD HH:mm:ss')
      const endTime = values.timeRange?.[1]?.format('YYYY-MM-DD HH:mm:ss')
      onSubmit({
        ...values,
        startTime: startTime || values.startTime,
        endTime,
        severity: selectedSeverity
      })
    })
  }

  return (
    <Card
      title={mode === 'create' ? '创建事件' : '编辑事件'}
      extra={
        <Space>
          <Button icon={<CloseOutlined />} onClick={onCancel}>
            取消
          </Button>
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSubmit} loading={loading}>
            保存
          </Button>
        </Space>
      }
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        style={{ maxWidth: 800 }}
      >
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              name="title"
              label="事件标题"
              rules={[{ required: true, message: '请输入事件标题' }]}
            >
              <Input placeholder="请输入事件标题" maxLength={200} showCount />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="severity"
              label="严重级别"
              rules={[{ required: true, message: '请选择严重级别' }]}
            >
              <Select
                value={selectedSeverity}
                onChange={setSelectedSeverity}
                placeholder="选择严重级别"
              >
                {severityOptions.map((opt) => (
                  <Select.Option key={opt.value} value={opt.value}>
                    <Space>
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: opt.color,
                          display: 'inline-block'
                        }}
                      />
                      {opt.label}
                    </Space>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="status"
              label="状态"
              rules={[{ required: true, message: '请选择状态' }]}
            >
              <Select placeholder="选择状态">
                {statusOptions.map((opt) => (
                  <Select.Option key={opt.value} value={opt.value}>
                    {opt.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="timeRange" label="发生时间">
              <RangePicker
                showTime
                style={{ width: '100%' }}
                placeholder={['开始时间', '结束时间']}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="team" label="负责团队">
              <Input placeholder="请输入负责团队" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item name="affectedServices" label="影响服务">
              <Select mode="tags" placeholder="输入服务名称后按回车">
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item name="impact" label="影响范围">
              <Input placeholder="请描述影响范围" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item name="description" label="事件描述">
              <TextArea
                rows={4}
                placeholder="请详细描述事件情况"
                maxLength={2000}
                showCount
              />
            </Form.Item>
          </Col>
        </Row>

        <Divider />

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item name="tags" label="标签">
              <Select mode="tags" placeholder="添加标签">
              </Select>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Card>
  )
}
