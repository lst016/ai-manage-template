import React, { useState } from 'react'
import { Form, Select, Input, Button, Space, Card, Table, Typography, Tag, Popconfirm, Empty } from 'antd'
import { PlusOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import type { FlagRule, FlagTarget } from '../../api/featureFlag'

const { Text } = Typography

interface TargetEditorProps {
  flagKey: string
  rules: FlagRule[]
  targets: FlagTarget[]
  onRulesChange: (rules: FlagRule[]) => void
  onTargetsChange: (targets: FlagTarget[]) => void
  loading?: boolean
}

const operatorOptions = [
  { value: 'eq', label: '等于' },
  { value: 'neq', label: '不等于' },
  { value: 'contains', label: '包含' },
  { value: 'not_contains', label: '不包含' },
  { value: 'in', label: '在列表中' },
  { value: 'not_in', label: '不在列表中' },
  { value: 'gt', label: '大于' },
  { value: 'lt', label: '小于' },
  { value: 'gte', label: '大于等于' },
  { value: 'lte', label: '小于等于' }
]

const attributeOptions = [
  { value: 'userId', label: '用户ID' },
  { value: 'email', label: '邮箱' },
  { value: 'country', label: '国家' },
  { value: 'platform', label: '平台' },
  { value: 'version', label: '版本号' },
  { value: 'custom', label: '自定义属性' }
]

const targetTypeOptions = [
  { value: 'user', label: '用户' },
  { value: 'group', label: '用户组' },
  { value: 'ip_range', label: 'IP范围' }
]

export default function TargetEditor({
  rules,
  targets,
  onRulesChange,
  onTargetsChange,
  loading = false
}: TargetEditorProps) {
  const [activeTab, setActiveTab] = useState<'rules' | 'users'>('rules')
  const [newRule, setNewRule] = useState<Partial<FlagRule>>({
    attribute: 'userId',
    operator: 'eq',
    values: [],
    value: true
  })
  const [newTarget, setNewTarget] = useState<Partial<FlagTarget>>({
    targetType: 'user',
    targetValue: '',
    include: true
  })

  const addRule = () => {
    if (!newRule.attribute || !newRule.operator || newRule.values?.length === 0) {
      return
    }
    onRulesChange([
      ...rules,
      {
        ...newRule,
        id: Date.now().toString()
      } as FlagRule
    ])
    setNewRule({
      attribute: 'userId',
      operator: 'eq',
      values: [],
      value: true
    })
  }

  const removeRule = (index: number) => {
    const updated = [...rules]
    updated.splice(index, 1)
    onRulesChange(updated)
  }

  const addTarget = () => {
    if (!newTarget.targetValue) return
    onTargetsChange([
      ...targets,
      {
        ...newTarget,
        id: Date.now()
      } as FlagTarget
    ])
    setNewTarget({
      targetType: 'user',
      targetValue: '',
      include: true
    })
  }

  const removeTarget = (index: number) => {
    const updated = [...targets]
    updated.splice(index, 1)
    onTargetsChange(updated)
  }

  const ruleColumns: ColumnsType<FlagRule> = [
    { title: '属性', dataIndex: 'attribute', key: 'attribute', width: 120 },
    { title: '条件', dataIndex: 'operator', key: 'operator', width: 120 },
    { title: '值', dataIndex: 'values', key: 'values', ellipsis: true },
    {
      title: '结果',
      dataIndex: 'value',
      key: 'value',
      width: 80,
      render: (val: boolean) => (
        <Tag color={val ? 'success' : 'default'}>
          {val ? '启用' : '禁用'}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_, __, index) => (
        <DeleteOutlined
          style={{ color: '#ff4d4f', cursor: 'pointer' }}
          onClick={() => removeRule(index)}
        />
      )
    }
  ]

  const targetColumns: ColumnsType<FlagTarget> = [
    { title: '类型', dataIndex: 'targetType', key: 'targetType', width: 100 },
    { title: '目标值', dataIndex: 'targetValue', key: 'targetValue', ellipsis: true },
    {
      title: '包含/排除',
      dataIndex: 'include',
      key: 'include',
      width: 100,
      render: (val: boolean) => (
        <Tag color={val ? 'blue' : 'orange'}>
          {val ? '包含' : '排除'}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_, __, index) => (
        <DeleteOutlined
          style={{ color: '#ff4d4f', cursor: 'pointer' }}
          onClick={() => removeTarget(index)}
        />
      )
    }
  ]

  return (
    <Card title="目标受众配置">
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <Space style={{ background: '#f5f5f5', padding: '8px 16px', borderRadius: 6, width: '100%' }}>
          <Button
            type={activeTab === 'rules' ? 'primary' : 'default'}
            size="small"
            onClick={() => setActiveTab('rules')}
          >
            规则配置
          </Button>
          <Button
            type={activeTab === 'users' ? 'primary' : 'default'}
            size="small"
            onClick={() => setActiveTab('users')}
          >
            用户列表
          </Button>
        </Space>

        {activeTab === 'rules' && (
          <>
            <Card size="small" title="添加规则">
              <Space wrap>
                <Select
                  value={newRule.attribute}
                  onChange={(v) => setNewRule({ ...newRule, attribute: v })}
                  options={attributeOptions}
                  placeholder="选择属性"
                  style={{ width: 120 }}
                  size="small"
                />
                <Select
                  value={newRule.operator}
                  onChange={(v) => setNewRule({ ...newRule, operator: v })}
                  options={operatorOptions}
                  placeholder="选择条件"
                  style={{ width: 120 }}
                  size="small"
                />
                <Input
                  value={newRule.values?.join(',')}
                  onChange={(e) =>
                    setNewRule({ ...newRule, values: e.target.value.split(',') })
                  }
                  placeholder="值（逗号分隔）"
                  style={{ width: 200 }}
                  size="small"
                />
                <Select
                  value={newRule.value}
                  onChange={(v) => setNewRule({ ...newRule, value: v })}
                  options={[
                    { value: true, label: '启用' },
                    { value: false, label: '禁用' }
                  ]}
                  style={{ width: 80 }}
                  size="small"
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={addRule}
                  size="small"
                >
                  添加
                </Button>
              </Space>
            </Card>

            <Table
              columns={ruleColumns}
              dataSource={rules}
              rowKey="id"
              size="small"
              pagination={false}
              locale={{ emptyText: <Empty description="暂无规则" /> }}
            />
          </>
        )}

        {activeTab === 'users' && (
          <>
            <Card size="small" title="添加用户">
              <Space wrap>
                <Select
                  value={newTarget.targetType}
                  onChange={(v) => setNewTarget({ ...newTarget, targetType: v })}
                  options={targetTypeOptions}
                  placeholder="选择类型"
                  style={{ width: 100 }}
                  size="small"
                />
                <Input
                  value={newTarget.targetValue}
                  onChange={(e) =>
                    setNewTarget({ ...newTarget, targetValue: e.target.value })
                  }
                  placeholder={
                    newTarget.targetType === 'user'
                      ? '用户ID'
                      : newTarget.targetType === 'ip_range'
                      ? 'IP范围'
                      : '用户组名称'
                  }
                  style={{ width: 200 }}
                  size="small"
                />
                <Select
                  value={newTarget.include}
                  onChange={(v) => setNewTarget({ ...newTarget, include: v })}
                  options={[
                    { value: true, label: '包含' },
                    { value: false, label: '排除' }
                  ]}
                  style={{ width: 80 }}
                  size="small"
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={addTarget}
                  size="small"
                >
                  添加
                </Button>
              </Space>
            </Card>

            <Table
              columns={targetColumns}
              dataSource={targets}
              rowKey="id"
              size="small"
              pagination={false}
              locale={{ emptyText: <Empty description="暂无用户" /> }}
            />
          </>
        )}
      </Space>
    </Card>
  )
}
