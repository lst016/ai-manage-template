import React, { useState } from 'react';
import { Button, Space, Badge, Modal, Form, Input, message } from 'antd';
import { DeleteOutlined, EditOutlined, ExportOutlined } from '@ant-design/icons';
import { batchDelete, batchUpdate } from '../../api/batch';

interface BatchToolbarProps {
  selectedRowKeys: React.Key[];
  tableName: string;
  onRefresh: () => void;
}

const BatchToolbar: React.FC<BatchToolbarProps> = ({ selectedRowKeys, tableName, onRefresh }) => {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm] = Form.useForm();

  const handleBatchDelete = async () => {
    try {
      await batchDelete(tableName, selectedRowKeys as number[]);
      message.success(`成功删除 ${selectedRowKeys.length} 条记录`);
      setDeleteModalOpen(false);
      onRefresh();
    } catch (err) {
      message.error('批量删除失败');
    }
  };

  const handleBatchEdit = async () => {
    try {
      const values = await editForm.validateFields();
      await batchUpdate(tableName, selectedRowKeys as number[], values);
      message.success(`成功更新 ${selectedRowKeys.length} 条记录`);
      setEditModalOpen(false);
      editForm.resetFields();
      onRefresh();
    } catch (err) {
      message.error('批量更新失败');
    }
  };

  return (
    <Space>
      <Badge count={selectedRowKeys.length} showZero color="#1890ff">
        <Button icon={<DeleteOutlined />} onClick={() => setDeleteModalOpen(true)}>批量删除</Button>
      </Badge>
      <Button icon={<EditOutlined />} onClick={() => setEditModalOpen(true)}>
        批量编辑
      </Button>
      <Button icon={<ExportOutlined />}>导出</Button>

      {/* Delete Confirmation Modal */}
      <Modal
        title="确认批量删除"
        open={deleteModalOpen}
        onOk={handleBatchDelete}
        onCancel={() => setDeleteModalOpen(false)}
      >
        <p>确定删除选中的 {selectedRowKeys.length} 条记录吗？此操作不可恢复。</p>
      </Modal>

      {/* Edit Modal */}
      <Modal
        title="批量编辑"
        open={editModalOpen}
        onOk={handleBatchEdit}
        onCancel={() => { setEditModalOpen(false); editForm.resetFields(); }}
      >
        <Form form={editForm} layout="vertical">
          <Form.Item name="field" label="编辑字段" rules={[{ required: true }]}>
            <Input placeholder="字段名" />
          </Form.Item>
          <Form.Item name="value" label="新值" rules={[{ required: true }]}>
            <Input placeholder="新值" />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
};

export default BatchToolbar;
