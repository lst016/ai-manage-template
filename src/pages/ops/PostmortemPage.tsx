import {useEffect, useState} from 'react'
import {Alert, Button, Card, Form, Input, InputNumber, Space, Typography, message} from 'antd'
import {ArrowLeftOutlined, PlusOutlined} from '@ant-design/icons'
import {useNavigate, useSearchParams} from 'react-router-dom'
import {definePageMeta} from '@/hooks'
import {
  createIncidentPostmortem,
  getIncident,
  getIncidentPostmortem,
  toIncidentPostmortemFormValues,
  toIncidentPostmortemPayload,
  updateIncidentPostmortem,
} from '@/api/incident'
import type {IncidentPostmortemFormValues} from '@/api/incident'

definePageMeta({
  path: 'ops/incidents/postmortem',
  title: '复盘报告',
  parent: 'ops/incidents',
  hidden: true,
})

export default function PostmortemPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const incidentId = Number(searchParams.get('id'))
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [incidentTitle, setIncidentTitle] = useState('')
  const [postmortemId, setPostmortemId] = useState<number | undefined>()
  const [form] = Form.useForm<IncidentPostmortemFormValues>()

  const fetchData = async () => {
    if (!incidentId) return
    setLoading(true)
    try {
      const [incident, postmortem] = await Promise.all([
        getIncident(incidentId),
        getIncidentPostmortem(incidentId),
      ])
      setIncidentTitle(incident?.title || '')
      setPostmortemId(postmortem?.id)
      form.setFieldsValue(postmortem ? toIncidentPostmortemFormValues(postmortem) : {status: 'DRAFT', actionItemsList: []})
    } catch {
      message.error('加载复盘数据失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [incidentId])

  const handleSubmit = async (values: IncidentPostmortemFormValues) => {
    if (!incidentId) return
    setSaving(true)
    try {
      const payload = toIncidentPostmortemPayload(values)
      if (postmortemId) {
        const updated = await updateIncidentPostmortem(postmortemId, payload)
        setPostmortemId(updated.id)
      } else {
        const created = await createIncidentPostmortem(incidentId, payload)
        setPostmortemId(created.id)
      }
      message.success('复盘报告已保存')
      fetchData()
    } catch {
      message.error('保存复盘失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Space direction="vertical" size={16} style={{width: '100%'}}>
      <Space>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(`/ops/incidents/detail?id=${incidentId}`)}>返回事件</Button>
        <Typography.Title level={3} style={{margin: 0}}>复盘报告</Typography.Title>
      </Space>

      <Alert
        type="info"
        showIcon
        message={incidentTitle ? `当前事件：${incidentTitle}` : '当前未找到对应事件'}
      />

      <Card loading={loading} title="复盘内容" extra={<Button type="primary" onClick={() => form.submit()} loading={saving}>保存</Button>}>
        <Form<IncidentPostmortemFormValues> form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="summary" label="摘要"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="impact" label="影响范围"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="rootCause" label="根因分析"><Input.TextArea rows={4} /></Form.Item>
          <Form.Item name="timelineDetail" label="详细时间线"><Input.TextArea rows={4} /></Form.Item>
          <Form.Item name="lessonsLearned" label="经验总结"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="contributingFactors" label="促成因素"><Input.TextArea rows={2} /></Form.Item>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12}}>
            <Form.Item name="detectionMethod" label="发现方式"><Input /></Form.Item>
            <Form.Item name="timeToDetectMinutes" label="MTTD(分钟)"><InputNumber style={{width: '100%'}} min={0} /></Form.Item>
            <Form.Item name="timeToResolveMinutes" label="MTTR(分钟)"><InputNumber style={{width: '100%'}} min={0} /></Form.Item>
          </div>
          <Form.Item name="status" label="状态"><Input placeholder="DRAFT / REVIEW / PUBLISHED" /></Form.Item>

          <Form.List name="actionItemsList">
            {(fields, {add, remove}) => (
              <Space direction="vertical" size={12} style={{width: '100%'}}>
                <Typography.Title level={5} style={{margin: 0}}>行动项</Typography.Title>
                {fields.map((field) => (
                  <Card key={field.key} size="small">
                    <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: 12, alignItems: 'end'}}>
                      <Form.Item name={[field.name, 'description']} label="描述" rules={[{required: true, message: '请输入行动项描述'}]}>
                        <Input />
                      </Form.Item>
                      <Form.Item name={[field.name, 'owner']} label="负责人"><Input /></Form.Item>
                      <Form.Item name={[field.name, 'dueDate']} label="截止日期"><Input placeholder="2026-04-30" /></Form.Item>
                      <Form.Item name={[field.name, 'status']} label="状态"><Input placeholder="open" /></Form.Item>
                      <Button danger onClick={() => remove(field.name)}>删除</Button>
                    </div>
                  </Card>
                ))}
                <Button icon={<PlusOutlined />} onClick={() => add({status: 'open'})}>新增行动项</Button>
              </Space>
            )}
          </Form.List>
        </Form>
      </Card>
    </Space>
  )
}
