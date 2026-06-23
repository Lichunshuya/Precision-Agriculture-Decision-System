import { Layout, Avatar, Dropdown, Space, Typography, Button } from "antd";
import { UserOutlined, LogoutOutlined, ReloadOutlined, MenuOutlined } from "@ant-design/icons";
import { useAuth } from "@/context/AuthContext";
import { theme } from "@/theme";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

const { Header } = Layout;
const { Text } = Typography;

interface AppHeaderProps {
  onMenuClick?: () => void;
  showMenuButton?: boolean;
}

const AppHeader: React.FC<AppHeaderProps> = ({ onMenuClick, showMenuButton }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const menuItems = [
    {
      key: "profile",
      label: "个人设置",
      icon: <UserOutlined />,
      onClick: () => navigate("/profile"),
    },
    {
      key: "logout",
      label: "退出登录",
      icon: <LogoutOutlined />,
      onClick: logout,
    },
  ];

  return (
    <Header
      className="agricultural-header"
      style={{
        background: "#FFFFFF",
        padding: isMobile ? "0 12px" : "0 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: `1px solid ${theme.borderColor}`,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
        height: isMobile ? 56 : theme.headerHeight,
        lineHeight: isMobile ? "56px" : `${theme.headerHeight}px`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: isMobile ? "8px" : "12px",
          flexShrink: 0,
        }}
      >
        {showMenuButton && (
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={onMenuClick}
            style={{ color: theme.textPrimary, padding: "0 4px" }}
          />
        )}
        <img
          src="/images/logo.png"
          alt="农业遥感监测系统"
          style={{ width: isMobile ? "28px" : "36px", height: isMobile ? "28px" : "36px" }}
        />
        <Text
          strong
          style={{
            fontSize: isMobile ? 14 : 18,
            color: theme.primaryColor,
            fontWeight: 600,
            letterSpacing: "1px",
            whiteSpace: "nowrap",
          }}
        >
          {isMobile ? "精准农业" : "精准农业决策系统"}
        </Text>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: isMobile ? "12px" : "24px", flexShrink: 0 }}>
        {!isMobile && (
          <Text
            style={{
              color: theme.textAuxiliary,
              fontSize: 14,
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <ReloadOutlined style={{ color: theme.primaryColor }} />
            更新时间: {dayjs().format("YYYY-MM-DD HH:mm")}
          </Text>
        )}

        <Dropdown
          menu={{ items: menuItems }}
          placement="bottomRight"
          dropdownRender={(menu) => (
            <div
              className="agricultural-dropdown"
              style={{
                background: "#FFFFFF",
                border: `1px solid ${theme.borderColor}`,
                borderRadius: "8px",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
              }}
            >
              {menu}
            </div>
          )}
        >
          <Space style={{ cursor: "pointer", color: theme.textSecondary }} size={isMobile ? 4 : 8}>
            <Avatar
              icon={<UserOutlined />}
              size={isMobile ? 28 : 32}
              style={{
                background: theme.primaryColor,
              }}
            />
            {!isMobile && (
              <Text style={{ color: theme.textSecondary }}>
                {user?.realName || user?.username}
              </Text>
            )}
          </Space>
        </Dropdown>
      </div>
    </Header>
  );
};

export default AppHeader;