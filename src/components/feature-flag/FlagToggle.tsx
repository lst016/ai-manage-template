import {Space, Switch, Tag} from 'antd'

interface FlagToggleProps {
  checked?: boolean
  loading?: boolean
  onChange: (checked: boolean) => void
}

export default function FlagToggle({checked, loading, onChange}: FlagToggleProps) {
  return (
    <Space>
      <Switch checked={checked} loading={loading} onChange={onChange} />
      <Tag color={checked ? 'success' : 'default'}>{checked ? '已启用' : '已关闭'}</Tag>
    </Space>
  )
}
