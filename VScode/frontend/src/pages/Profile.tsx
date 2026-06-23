import { Card, Descriptions, Button, Form, Input, App, Typography } from "antd";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { authApi } from "@/api/auth";
import { theme } from "@/theme";

const roleNameMap: Record<string, string> = {
  ADMIN: "管理员",
  FARMER: "农户",
};

const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { message } = App.useApp();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const res = await authApi.updateProfile(values);
      const updatedData = res.data.data;
      const newUser = {
        ...user!,
        realName: updatedData.realName ?? user!.realName,
        phone: updatedData.phone ?? user!.phone,
        email: updatedData.email ?? user!.email,
        roles: updatedData.roles ?? user!.roles,
      };
      updateUser(newUser);
      message.success("个人信息已更新");
      setEditing(false);
    } catch (error) {
      message.error("更新失败");
    } finally {
      setLoading(false);
    }
  };

  const displayRoles =
    user?.roles?.map((r) => roleNameMap[r] || r).join("、") || "-";

  return (
    <div>
      <div className="dashboard-header">
        <Typography.Title level={4} style={{ margin: 0, color: theme.textPrimary }}>
          个人设置
        </Typography.Title>
      </div>
      <Card className="agricultural-card" style={{ maxWidth: 600 }}>
        {!editing ? (
          <>
            <Descriptions column={1} bordered>
              <Descriptions.Item label="用户名">
                {user?.username}
              </Descriptions.Item>
              <Descriptions.Item label="真实姓名">
                {user?.realName || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="手机号">
                {user?.phone || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="邮箱">
                {user?.email || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="角色">{displayRoles}</Descriptions.Item>
            </Descriptions>
            <Button
              className="btn-primary"
              style={{ marginTop: 16 }}
              onClick={() => setEditing(true)}
            >
              编辑资料
            </Button>
          </>
        ) : (
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            initialValues={user || {}}
          >
            <Form.Item name="realName" label="真实姓名">
              <Input />
            </Form.Item>
            <Form.Item name="phone" label="手机号">
              <Input />
            </Form.Item>
            <Form.Item name="email" label="邮箱">
              <Input />
            </Form.Item>
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                className="btn-primary"
              >
                保存
              </Button>
              <Button style={{ marginLeft: 8 }} onClick={() => setEditing(false)}>
                取消
              </Button>
            </Form.Item>
          </Form>
        )}
      </Card>
    </div>
  );
};

export default Profile;