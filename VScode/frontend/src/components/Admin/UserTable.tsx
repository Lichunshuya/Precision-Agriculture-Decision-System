import { Table, Button, Space, Tag, Popconfirm } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { User } from "@/types";

interface Props {
  users: User[];
  loading?: boolean;
  onEdit: (user: User) => void;
  onDelete: (id: number) => void;
}

const UserTable: React.FC<Props> = ({ users, loading, onEdit, onDelete }) => {
  const columns = [
    { title: "用户名", dataIndex: "username" },
    { title: "真实姓名", dataIndex: "realName" },
    { title: "手机号", dataIndex: "phone" },
    {
      title: "状态",
      dataIndex: "status",
      render: (status: number) => (
        <Tag color={status === 1 ? "green" : "red"}>
          {status === 1 ? "启用" : "禁用"}
        </Tag>
      ),
    },
    {
      title: "操作",
      render: (_: any, record: User) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => onEdit(record)} />
          <Popconfirm title="确认删除？" onConfirm={() => onDelete(record.id)}>
            <Button icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Table columns={columns} dataSource={users} rowKey="id" loading={loading} />
  );
};

export default UserTable;
