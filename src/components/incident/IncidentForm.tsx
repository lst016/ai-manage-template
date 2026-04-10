import {Form, Input, InputNumber, Select} from 'antd'
import type {FormInstance} from 'antd'
import type {Incident, IncidentSeverity, IncidentStatus} from '@/api/incident'

const severityOptions: {label: string; value: IncidentSeverity}[] = [
  {label: 'P1', value: 'P1'},
  {label: 'P2', value: 'P2'},
  {label: 'P3', value: 'P3'},
  {label: 'P4', value: 'P4'},
]

const statusOptions: {label: string; value: IncidentStatus}[] = [
  {label: 'OPEN', value: 'OPEN'},
  {label: 'INVESTIGATING', value: 'INVESTIGATING'},
  {label: 'RESOLVED', value: 'RESOLVED'},
  {label: 'CLOSED', value: 'CLOSED'},
]

interface IncidentFormProps {
  form: FormInstance<Incident>
  onFinish: (values: Incident) => void
}

export default function IncidentForm({form, onFinish}: IncidentFormProps) {
  return (
    <Form<Incident> form={form} layout="vertical" onFinish={onFinish}>
      <Form.Item name="title" label="事件标题" rules={[{required: true, message: '请输入事件标题'}]}>
        <Input placeholder="例如：核心 API 响应时间异常" />
      </Form.Item>

      <Form.Item name="description" label="描述">
        <Input.TextArea rows={4} placeholder="补充影响、现象和处理上下文" />
      </Form.Item>

      <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12}}>
        <Form.Item name="severity" label="严重级别" rules={[{required: true, message: '请选择严重级别'}]}>
          <Select options={severityOptions} />
        </Form.Item>
        <Form.Item name="status" label="状态" rules={[{required: true, message: '请选择状态'}]}>
          <Select options={statusOptions} />
        </Form.Item>
        <Form.Item name="priority" label="优先级">
          <InputNumber style={{width: '100%'}} min={1} max={4} />
        </Form.Item>
        <Form.Item name="incidentType" label="事件类型">
          <Input placeholder="availability / latency / deploy" />
        </Form.Item>
        <Form.Item name="affectedService" label="影响服务">
          <Input placeholder="service-api" />
        </Form.Item>
        <Form.Item name="affectedComponent" label="影响组件">
          <Input placeholder="gateway / redis / mysql" />
        </Form.Item>
        <Form.Item name="assignedName" label="负责人">
          <Input placeholder="张三" />
        </Form.Item>
        <Form.Item name="assignedTo" label="负责人 ID">
          <InputNumber style={{width: '100%'}} min={0} />
        </Form.Item>
        <Form.Item name="reporterName" label="报告人">
          <Input placeholder="系统或值班同学" />
        </Form.Item>
        <Form.Item name="reporterId" label="报告人 ID">
          <InputNumber style={{width: '100%'}} min={0} />
        </Form.Item>
      </div>
    </Form>
  )
}
