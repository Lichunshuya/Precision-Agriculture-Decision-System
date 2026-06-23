import { Layout, Button, Drawer } from "antd";
import { Outlet } from "react-router-dom";
import AppHeader from "./AppHeader";
import SideMenu from "./SideMenu";
import { useAuth } from "@/context/AuthContext";
import { theme } from "@/theme";
import { MenuOutlined } from "@ant-design/icons";
import { useState, useEffect } from "react";

const { Content, Sider } = Layout;

const AppLayout: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!isAuthenticated) return <Outlet />;

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  return (
    <Layout style={{ minHeight: "100vh", background: theme.backgroundColor }}>
      <Layout style={{ position: "relative" }}>
        <AppHeader onMenuClick={toggleDrawer} showMenuButton={isMobile} />
        <Layout>
          {!isMobile ? (
            <Sider
              width={theme.siderWidth}
              className="agricultural-sider"
              style={{
                background: "#FFFFFF",
                borderRight: `1px solid ${theme.borderColor}`,
              }}
            >
              <SideMenu />
            </Sider>
          ) : (
            <div style={{ position: "fixed", top: 70, left: 16, zIndex: 999 }}>
              <Button
                type="primary"
                icon={<MenuOutlined />}
                onClick={toggleDrawer}
                style={{ background: theme.primaryColor, border: "none" }}
              >
                菜单
              </Button>
            </div>
          )}
          <Content
            style={{
              margin: isMobile ? 12 : 16,
              position: "relative",
              background: theme.backgroundColor,
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            <Outlet />
          </Content>
        </Layout>
      </Layout>
      <Drawer
        title="菜单"
        placement="left"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        width={280}
        styles={{ body: { padding: 0 } }}
      >
        <SideMenu />
      </Drawer>
    </Layout>
  );
};

export default AppLayout;