import { Table, Button, Space, Tag, Modal, message as antMessage, App, Card, Typography } from "antd";
import { useEffect, useState } from "react";
import { fieldApi } from "@/api/field";
import { Field, User } from "@/types";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import FieldFormModal from "@/components/FieldForm/FieldFormModal";
import { useAuth } from "@/context/AuthContext";
import { theme } from "@/theme";

const { Title } = Typography;

const AdminFieldManage: React.FC = () => {
  const { message: antMessage } = App.useApp();
  const { isAdmin } = useAuth();
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingField, setEditingField] = useState<Field | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchFields = () => {
    setLoading(true);
    fieldApi
      .getAllWithUser({ page: 1, size: 100 })
      .then((res) => setFields(res.data.data.records))
      .finally(() => setLoading(false));
  };

  const fetchUsers = () => {
    fieldApi.getSimpleUsers().then((res) => setUsers(res.data.data));
  };

  useEffect(() => {
    fetchFields();
    if (isAdmin) fetchUsers();
  }, []);

  const handleDelete = (id: number) => {
    Modal.confirm({
      title: "确认删除该地块？",
      onOk: () =>
        fieldApi.delete(id).then(() => {
          antMessage.success("删除成功");
          fetchFields();
        }),
    });
  };

  const columns = [
    { title: "地块编码", dataIndex: "fieldCode", width: 100, ellipsis: true },
    { title: "地块名称", dataIndex: "fieldName", width: 100, ellipsis: true },
    {
      title: "所属农户",
      dataIndex: "userName",
      width: 100,
      ellipsis: true,
      render: (text: string) => text || "-",
    },
    { title: "面积(亩)", dataIndex: "area", width: 80, ellipsis: true },
    {
      title: "状态",
      dataIndex: "status",
      width: 80,
      render: (s: number) => (
        <Tag color={s === 1 ? "green" : "default"} style={{ fontSize: isMobile ? 12 : 14 }}>
          {s === 1 ? "种植中" : "休耕"}
        </Tag>
      ),
    },
    {
      title: "操作",
      width: 100,
      render: (_: any, record: Field) => (
        <Space size={isMobile ? "small" : "middle"}>
          <Button
            size={isMobile ? "small" : "middle"}
            icon={<EditOutlined />}
            onClick={() => {
              setEditingField(record);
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

  return (
    <div>
      <div className="dashboard-header">
        <Title level={isMobile ? 5 : 4} style={{ margin: 0, color: theme.textPrimary }}>
          全域地块管理
        </Title>
        <Button
          className="btn-primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingField(null);
            setModalVisible(true);
          }}
        >
          {isMobile ? "新增" : "新增地块"}
        </Button>
      </div>
      <Card className="agricultural-card" bodyStyle={{ padding: isMobile ? 8 : 16 }}>
        <Table
          columns={columns}
          dataSource={fields}
          rowKey="id"
          loading={loading}
          className="agricultural-table"
          scroll={{ x: 'max-content' }}
          size={isMobile ? "small" : "middle"}
          pagination={isMobile ? false : { pageSize: 10 }}
        />
      </Card>
      <FieldFormModal
        visible={modalVisible}
        initialValues={editingField}
        users={users}
        isAdmin={isAdmin}
        onCancel={() => setModalVisible(false)}
        onSuccess={() => {
          setModalVisible(false);
          fetchFields();
        }}
      />
    </div>
  );
};

export default AdminFieldManage;