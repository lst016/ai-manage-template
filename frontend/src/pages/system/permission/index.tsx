import React, { useState, useEffect } from 'react';
import { Tree, Card, Row, Col, Select, Button, message, Spin, Space } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { roleApi, RoleDTO, PermissionDTO } from '../../../api/role';

const { TreeNode } = Tree;

export default function PermissionManagement() {
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [menuTree, setMenuTree] = useState<PermissionDTO[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [roleLoading, setRoleLoading] = useState(false);

  // Load roles on mount
  useEffect(() => {
    loadRoles();
    loadMenuTree();
  }, []);

  // Load permissions when role is selected
  useEffect(() => {
    if (selectedRoleId) {
      loadRolePermissions(selectedRoleId);
    } else {
      setSelectedKeys([]);
    }
  }, [selectedRoleId]);

  const loadRoles = async () => {
    setRoleLoading(true);
    try {
      const res = await roleApi.list();
      if (res.code === 0) {
        setRoles(res.data || []);
      }
    } catch (e) {
      message.error('获取角色列表失败');
    } finally {
      setRoleLoading(false);
    }
  };

  const loadMenuTree = async () => {
    setLoading(true);
    try {
      const res = await roleApi.menuTree();
      if (res.code === 0) {
        setMenuTree(res.data || []);
      }
    } catch (e) {
      message.error('获取菜单树失败');
    } finally {
      setLoading(false);
    }
  };

  const loadRolePermissions = async (roleId: number) => {
    try {
      const res = await roleApi.getPermissions(roleId);
      if (res.code === 0) {
        setSelectedKeys(res.data || []);
      }
    } catch (e) {
      message.error('获取角色权限失败');
    }
  };

  const handleSave = async () => {
    if (!selectedRoleId) {
      message.warning('请先选择角色');
      return;
    }
    setSaving(true);
    try {
      const res = await roleApi.updatePermissions(selectedRoleId, selectedKeys);
      if (res.code === 0) {
        message.success('权限保存成功');
      } else {
        message.error(res.message || '保存失败');
      }
    } catch (e: any) {
      message.error(e?.response?.data?.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleSelectRole = (value: number) => {
    setSelectedRoleId(value);
  };

  const handleTreeSelect = (keys: string[]) => {
    setSelectedKeys(keys);
  };

  const handleReload = () => {
    loadMenuTree();
    if (selectedRoleId) {
      loadRolePermissions(selectedRoleId);
    }
  };

  const renderTreeNodes = (data: PermissionDTO[]): React.ReactNode[] => {
    return data.map((item) => {
      if (item.children && item.children.length > 0) {
        return (
          <TreeNode key={String(item.id)} title={item.permissionName} icon={item.icon ? <span>{item.icon}</span> : undefined}>
            {renderTreeNodes(item.children)}
          </TreeNode>
        );
      }
      return <TreeNode key={String(item.id)} title={item.permissionName} icon={item.icon ? <span>{item.icon}</span> : undefined} />;
    });
  };

  return (
    <div style={{ padding: 24 }}>
      <Card
        title="权限管理"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={handleReload}>
              刷新
            </Button>
            <Button type="primary" onClick={handleSave} loading={saving} disabled={!selectedRoleId}>
              保存配置
            </Button>
          </Space>
        }
      >
        <Row gutter={24}>
          <Col span={6}>
            <Card title="选择角色" size="small" style={{ height: '100%' }}>
              <Select
                style={{ width: '100%' }}
                placeholder="请选择角色"
                value={selectedRoleId}
                onChange={handleSelectRole}
                loading={roleLoading}
                allowClear
              >
                {roles.map((role) => (
                  <Select.Option key={role.id} value={role.id!}>
                    {role.roleName}
                  </Select.Option>
                ))}
              </Select>
              {selectedRoleId && (
                <div style={{ marginTop: 16 }}>
                  <small style={{ color: '#999' }}>
                    已选择角色，可勾选右侧菜单权限进行分配
                  </small>
                </div>
              )}
            </Card>
          </Col>
          <Col span={18}>
            <Card title="菜单权限树" size="small" style={{ height: '100%', minHeight: 400 }}>
              {loading ? (
                <div style={{ textAlign: 'center', padding: 40 }}>
                  <Spin />
                </div>
              ) : (
                <Tree
                  checkable
                  selectable={false}
                  defaultExpandAll
                  checkedKeys={selectedKeys}
                  onCheck={(checked) => {
                    // Handle both array and React.Key[] types
                    const checkedKeys = Array.isArray(checked) ? checked : (checked as any)?.checked || [];
                    setSelectedKeys(checkedKeys.map(String));
                  }}
                >
                  {renderTreeNodes(menuTree)}
                </Tree>
              )}
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
}
