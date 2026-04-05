import { useState, useEffect } from 'react'
import { Select, Tag, Space } from 'antd'
import type { AiPromptTemplate } from '@/types'

interface TemplateSelectorProps {
  value?: string
  onChange?: (templateId: string) => void
}

const CATEGORY_COLORS: Record<string, string> = {
  '通用': 'default',
  '电商': 'blue',
  'CRM': 'purple',
  '用户管理': 'green',
  '订单管理': 'orange'
}

export default function TemplateSelector({ value, onChange }: TemplateSelectorProps) {
  const [templates, setTemplates] = useState<AiPromptTemplate[]>([])

  useEffect(() => {
    fetch('/api/ai/templates')
      .then(res => res.json())
      .then(data => {
        if (data.code === 200 || data.code === 0) {
          setTemplates(data.data || data.result || [])
        } else {
          setTemplates(data.result || [])
        }
      })
      .catch(() => {
        // Fallback to empty on error
        setTemplates([])
      })
  }, [])

  return (
    <Select
      value={value}
      onChange={onChange}
      placeholder="选择行业模板"
      style={{ width: 200 }}
      optionLabelProp="label"
    >
      {templates.map(t => (
        <Select.Option
          key={t.id}
          value={t.id}
          label={t.name}
        >
          <Space>
            <Tag color={CATEGORY_COLORS[t.category] || 'default'}>
              {t.category}
            </Tag>
            <span>{t.name}</span>
          </Space>
        </Select.Option>
      ))}
    </Select>
  )
}
