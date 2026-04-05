import { useState } from 'react'
import { Modal, Rate, Input, Button, Space, Tag, message } from 'antd'
import { CheckCircleOutlined, EditOutlined, CloseCircleOutlined } from '@ant-design/icons'

const { TextArea } = Input

interface ConfigFeedbackProps {
  visible: boolean
  onClose: () => void
  aiConfig: any      // AI 生成的配置
  finalConfig: any   // 用户最终使用的配置
  pageKey: string
  templateId?: string
  onFeedbackSubmit?: (feedbackId: number) => void
}

interface ConfigDiff {
  added: string[]
  removed: string[]
  modified: string[]
}

// 简单的配置差异计算
const diffConfigs = (ai: any, final: any): ConfigDiff => {
  const diff: ConfigDiff = { added: [], removed: [], modified: [] }
  
  const aiFields = new Set((ai?.tableColumns || []).map((c: any) => c.field))
  const finalFields = new Set((final?.tableColumns || []).map((c: any) => c.field))
  
  // 新增的列
  finalFields.forEach(f => {
    if (!aiFields.has(f)) {
      diff.added.push(f)
    }
  })
  
  // 删除的列
  aiFields.forEach(f => {
    if (!finalFields.has(f)) {
      diff.removed.push(f)
    }
  })
  
  // 修改的列（字段名相同但属性不同）
  if (ai?.tableColumns && final?.tableColumns) {
    ai?.tableColumns?.forEach((aiCol: any) => {
      const finalCol = final?.tableColumns?.find((c: any) => c.field === aiCol.field)
      if (finalCol) {
        if (aiCol.title !== finalCol.title || aiCol.dataType !== finalCol.dataType) {
          diff.modified.push(aiCol.field)
        }
      }
    })
  }
  
  return diff
}

export default function ConfigFeedback({
  visible,
  onClose,
  aiConfig,
  finalConfig,
  pageKey,
  templateId,
  onFeedbackSubmit,
}: ConfigFeedbackProps) {
  const [rating, setRating] = useState(5)
  const [feedbackType, setFeedbackType] = useState<'accept' | 'modify' | 'reject'>('accept')
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  
  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      // 计算修改内容
      const modifications = diffConfigs(aiConfig, finalConfig)
      
      const response = await fetch('/api/ai/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pageKey,
          templateId,
          feedbackType,
          rating,
          aiConfigSnapshot: JSON.stringify(aiConfig),
          finalConfigSnapshot: JSON.stringify(finalConfig),
          modifications: JSON.stringify(modifications),
          comment,
        }),
      })
      
      const result = await response.json()
      
      if (result.code === 0) {
        message.success('感谢您的反馈！')
        onFeedbackSubmit?.(result.data)
        onClose()
      } else {
        message.error(result.message || '提交失败')
      }
    } catch (error: any) {
      message.error(error.message || '提交失败')
    } finally {
      setSubmitting(false)
    }
  }
  
  const getDiffSummary = () => {
    const diff = diffConfigs(aiConfig, finalConfig)
    const parts: string[] = []
    if (diff.added.length > 0) {
      parts.push(`新增 ${diff.added.length} 列`)
    }
    if (diff.removed.length > 0) {
      parts.push(`删除 ${diff.removed.length} 列`)
    }
    if (diff.modified.length > 0) {
      parts.push(`修改 ${diff.modified.length} 列`)
    }
    return parts.length > 0 ? parts.join('、') : '无变更'
  }
  
  return (
    <Modal
      title="🤖 AI 配置反馈"
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button 
          key="submit" 
          type="primary" 
          onClick={handleSubmit}
          loading={submitting}
        >
          提交反馈
        </Button>,
      ]}
      width={480}
    >
      <div style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>
          这次 AI 生成的配置是否符合你的需求？
        </div>
        <Space>
          <Button
            icon={<CheckCircleOutlined />}
            type={feedbackType === 'accept' ? 'primary' : 'default'}
            onClick={() => setFeedbackType('accept')}
            style={feedbackType === 'accept' ? { background: '#52c41a', borderColor: '#52c41a' } : {}}
          >
            直接使用
          </Button>
          <Button
            icon={<EditOutlined />}
            type={feedbackType === 'modify' ? 'primary' : 'default'}
            onClick={() => setFeedbackType('modify')}
            style={feedbackType === 'modify' ? { background: '#faad14', borderColor: '#faad14' } : {}}
          >
            修改后使用
          </Button>
          <Button
            icon={<CloseCircleOutlined />}
            type={feedbackType === 'reject' ? 'primary' : 'default'}
            onClick={() => setFeedbackType('reject')}
            danger={feedbackType === 'reject'}
          >
            不满意
          </Button>
        </Space>
      </div>
      
      <div style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>
          评分
        </div>
        <Rate 
          value={rating} 
          onChange={setRating}
          tooltips={['很差', '较差', '一般', '较好', '很好']}
        />
        <span style={{ marginLeft: 8, color: '#666' }}>
          {rating > 0 && ['很差', '较差', '一般', '较好', '很好'][rating - 1]}
        </span>
      </div>
      
      {feedbackType === 'modify' && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 8, fontWeight: 500 }}>
            变更摘要
          </div>
          <Tag color="blue">{getDiffSummary()}</Tag>
        </div>
      )}
      
      <div style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>
          备注（可选）
        </div>
        <TextArea
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="告诉我们哪里可以改进..."
          rows={3}
          maxLength={500}
          showCount
        />
      </div>
      
      {feedbackType !== 'accept' && (
        <Tag color="orange" icon={<EditOutlined />}>
          你的反馈将帮助我们优化 AI 配置生成质量
        </Tag>
      )}
      
      {feedbackType === 'accept' && (
        <Tag color="green" icon={<CheckCircleOutlined />}>
          感谢你的认可！ 🎉
        </Tag>
      )}
    </Modal>
  )
}

// 导出差异计算工具函数，供其他组件使用
export { diffConfigs }
