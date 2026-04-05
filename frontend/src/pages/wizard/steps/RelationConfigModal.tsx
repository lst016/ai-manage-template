import { useEffect } from 'react'
import { Modal, Form, Select, Input } from 'antd'
import type { TableRelationDTO } from '../../../api/config'

interface RelationConfigModalProps {
  visible: boolean
  datasourceId: number
  tables: string[]
  editingRelation?: TableRelationDTO | null
  onOk: (relation: TableRelationDTO) => void
  onCancel: () => void
}

function RelationConfigModal({
  visible,
  datasourceId,
  tables,
  editingRelation,
  onOk,
  onCancel
}: RelationConfigModalProps) {
  const [form] = Form.useForm()

  useEffect(() => {
    if (visible && editingRelation) {
      form.setFieldsValue(editingRelation)
    } else if (visible) {
      form.resetFields()
    }
  }, [visible, editingRelation, form])

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const relation: TableRelationDTO = {
        ...values,
        datasourceId
      }
      onOk(relation)
      form.resetFields()
    } catch (error) {
      // Validation failed
    }
  }

  const relationTypeOptions = [
    { label: '多对一（ManyToOne）', value: 'many2one' },
    { label: '一对多（OneToMany）', value: 'one2many' },
    { label: '多对多（ManyToMany）', value: 'many2many' }
  ]

  const tableOptions = tables.map(t => ({ label: t, value: t }))

  return (
    <Modal
      title={editingRelation ? '编辑表关联' : '配置表关联'}
      open={visible}
      onOk={handleSubmit}
      onCancel={onCancel}
      okText="确定"
      cancelText="取消"
      destroyOnClose
    >
      <Form form={form} layout="vertical" initialValues={editingRelation || {}}>
        <Form.Item
          name="tableName"
          label="当前表"
          rules={[{ required: true, message: '请选择当前表' }]}
        >
          <Select
            placeholder="请选择当前表"
            options={tableOptions}
            disabled={!!editingRelation}
          />
        </Form.Item>

        <Form.Item
          name="relationType"
          label="关联类型"
          rules={[{ required: true, message: '请选择关联类型' }]}
        >
          <Select placeholder="请选择关联类型" options={relationTypeOptions} />
        </Form.Item>

        <Form.Item
          name="foreignTable"
          label="关联表"
          rules={[{ required: true, message: '请选择关联表' }]}
        >
          <Select
            placeholder="请选择关联表"
            options={tableOptions.filter(t => t.value !== form.getFieldValue('tableName'))}
          />
        </Form.Item>

        <Form.Item
          name="foreignKey"
          label="外键字段"
          tooltip="关联表的外键字段名"
        >
          <Input placeholder="例如：user_id" />
        </Form.Item>

        <Form.Item
          name="primaryKey"
          label="主键字段"
          tooltip="当前表的主键字段名"
        >
          <Input placeholder="例如：id" />
        </Form.Item>

        <Form.Item
          name="relationName"
          label="关系名称"
          tooltip="例如：订单-用户"
        >
          <Input placeholder="例如：订单-用户" />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default RelationConfigModal
