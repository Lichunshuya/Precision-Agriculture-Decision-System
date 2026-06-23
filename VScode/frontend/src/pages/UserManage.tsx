import { Table, Button, Modal, Form, Input, Select, Space, App, Card, Typography } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import { adminApi } from "@/api/admin";
import { User } from "@/types";
import { theme } from "@/theme";

const { Title } = Typography;

const roleNameMap: Record<string, string> = {
  ADMIN: "管理员",
  FARMER: "农户",
};

const UserManage: React.FC = () => {
  const { message } = App.useApp();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchUsers = () => {
    setLoading(true);
    adminApi
      .getUsers({ page: 1, size: 100 })
      .then((res) => setUsers(res.data.data.records))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (modalVisible && editingUser) {
      form.setFieldsValue({
        username: editingUser.username,
        realName: editingUser.realName,
        phone: editingUser.phone,
        email: editingUser.email,
        status: editingUser.status,
        roles: editingUser.roles,
      });
    } else if (modalVisible && !editingUser) {
      form.resetFields();
    }
  }, [modalVisible, editingUser, form]);

  const handleDelete = (id: number) => {
    Modal.confirm({
      title: "确认删除",
      onOk: () =>
        adminApi.deleteUser(id).then(() => {
          message.success("删除成功");
          fetchUsers();
        }),
    });
  };

  const onFinish = async (values: any) => {
    try {
      if (editingUser) {
        await adminApi.updateUser(editingUser.id, values);
        message.success("更新成功");
      } else {
        await adminApi.createUser(values);
        message.success("创建成功");
      }
      setModalVisible(false);
      fetchUsers();
    } catch (error) {
      // handled by interceptor
    }
  };

  const columns = [
    { title: "用户名", dataIndex: "username", width: 100, ellipsis: true },
    { title: "真实姓名", dataIndex: "realName", width: 100, ellipsis: true },
    { title: "手机号", dataIndex: "phone", width: 120, ellipsis: true },
    {
      title: "状态",
      dataIndex: "status",
      width: 80,
      render: (status: number) => (status === 1 ? "启用" : "禁用"),
    },
    {
      title: "角色",
      dataIndex: "roles",
      width: 100,
      render: (roles: string[]) =>
        roles?.map((r) => roleNameMap[r] || r).join("、") || "-",
    },
    {
      title: "操作",
      width: 120,
      render: (_: any, record: User) => (
        <Space size={isMobile ? "small" : "middle"}>
          <Button
            size={isMobile ? "small" : "middle"}
            icon={<EditOutlined />}
            onClick={() => {
              setEditingUser(record);
              setModalVisible(true);
            }}
          />
          <Button
            size={isMobile ? "small" : "middle"}
            icon={<DeleteOutlined />}
            danger
            onClick={() => handleDelete(record.id)}
          />
        </Space>
      ),
    },
  ];

  const roleOptions = [
    { label: "管理员", value: "ADMIN" },
    { label: "农户", value: "FARMER" },
  ];

  return (
    <div>
      <div className="dashboard-header">
        <Title level={isMobile ? 5 : 4} style={{ margin: 0, color: theme.textPrimary }}>
          用户管理
        </Title>
        <Button
          className="btn-primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingUser(null);
            setModalVisible(true);
          }}
        >
          {isMobile ? "新增" : "新增用户"}
        </Button>
      </div>
      <Card className="agricultural-card" bodyStyle={{ padding: isMobile ? 8 : 16 }}>
        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={loading}
          className="agricultural-table"
          scroll={{ x: 'max-content' }}
          size={isMobile ? "small" : "middle"}
          pagination={isMobile ? false : { pageSize: 10 }}
        />
      </Card>
      <Modal
        title={editingUser ? "编辑用户" : "新增用户"}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        destroyOnHidden
        width={isMobile ? "90%" : 520}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true }]}
          >
            <Input disabled={!!editingUser} />
          </Form.Item>
          {!editingUser && (
            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true }]}
            >
              <Input.Password />
            </Form.Item>
          )}
          <Form.Item name="realName" label="真实姓名">
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="手机号">
            <Input />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select
              options={[
                { label: "启用", value: 1 },
                { label: "禁用", value: 0 },
              ]}
            />
          </Form.Item>
          <Form.Item name="roles" label="角色">
            <Select mode="multiple" options={roleOptions} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManage;