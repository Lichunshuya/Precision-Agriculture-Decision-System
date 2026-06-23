import { Button, Form, Input, Card, App, Typography } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "@/api/auth";
import { useAuth } from "@/context/AuthContext";
import { theme } from "@/theme";
import { useState, useEffect } from "react";

const { Title } = Typography;

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { message } = App.useApp();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const onFinish = async (values: any) => {
    try {
      const res = await authApi.login(values);
      const { token, userId, username, realName, phone, email, roles } =
        res.data.data;
      const user = {
        id: userId,
        username,
        realName,
        phone,
        email,
        roles,
        status: 1,
      };
      login(token, user);
      message.success("登录成功");
      navigate("/dashboard");
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || "登录失败";
      message.error(msg);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundImage: `url('/images/startbackground.png')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        padding: isMobile ? "16px" : "0",
      }}
    >
      <Card
        className="agricultural-card"
        style={{
          width: isMobile ? "100%" : 400,
          maxWidth: 400,
          textAlign: "center",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.15)",
          borderRadius: 12,
          background: "rgba(255, 255, 255, 0.95)",
        }}
        bodyStyle={{ padding: isMobile ? 20 : 32 }}
      >
        <div style={{ marginBottom: 24 }}>
          <img
            src="/images/logo.png"
            alt="农业遥感监测系统"
            style={{
              width: isMobile ? "60px" : "72px",
              height: isMobile ? "60px" : "72px",
              marginBottom: "16px",
            }}
          />
          <Title
            level={isMobile ? 4 : 3}
            style={{
              color: theme.primaryColor,
              marginBottom: 0,
            }}
          >
            精准农业决策系统
          </Title>
          <p style={{ color: theme.textAuxiliary, marginTop: 8, marginBottom: 0, fontSize: isMobile ? 13 : 14 }}>
            智能农业遥感监测与管理平台
          </p>
        </div>
        <Form onFinish={onFinish} style={{ marginTop: isMobile ? 16 : 24 }}>
          <Form.Item
            name="username"
            rules={[{ required: true, message: "请输入用户名" }]}
          >
            <Input
              prefix={<UserOutlined style={{ color: theme.textAuxiliary }} />}
              placeholder="账号"
              size="large"
              style={{ borderRadius: 8, borderColor: "#E5E6EB" }}
            />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: "请输入密码" }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: theme.textAuxiliary }} />}
              placeholder="密码"
              size="large"
              style={{ borderRadius: 8, borderColor: "#E5E6EB" }}
            />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              size="large"
              style={{
                background: "#2E7D32",
                border: "none",
                borderRadius: 8,
                fontSize: 16,
                fontWeight: 600,
                height: 48,
              }}
            >
              登录
            </Button>
          </Form.Item>
        </Form>
        <div style={{ color: theme.textAuxiliary, marginTop: 16 }}>
          还没有账号？{" "}
          <Link to="/register" style={{ color: theme.primaryColor, fontWeight: 500 }}>
            立即注册
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default Login;