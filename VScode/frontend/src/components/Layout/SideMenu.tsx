import { Menu } from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import {
  DashboardOutlined,
  EnvironmentOutlined,
  LineChartOutlined,
  BellOutlined,
  BarChartOutlined,
  SettingOutlined,
  UserOutlined,
  HistoryOutlined,
  RobotOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/context/AuthContext";
import { theme } from "@/theme";

const SideMenu: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin } = useAuth();

  const farmerItems = [
    { key: "/dashboard", icon: <DashboardOutlined />, label: "工作台" },
    { key: "/monitor", icon: <LineChartOutlined />, label: "农田监测" },
    { key: "/fields", icon: <EnvironmentOutlined />, label: "地块管理" },
    { key: "/suggestions", icon: <BellOutlined />, label: "决策建议" },
    { key: "/statistics", icon: <BarChartOutlined />, label: "统计分析" },
    { key: "/model", icon: <RobotOutlined />, label: "模型推理" },
    { key: "/profile", icon: <UserOutlined />, label: "个人设置" },
  ];

  const adminItems = [
    { key: "/dashboard", icon: <DashboardOutlined />, label: "工作台" },
    {
      key: "/admin/dashboard",
      icon: <DashboardOutlined />,
      label: "管理仪表板",
    },
    { key: "/monitor", icon: <LineChartOutlined />, label: "农田监测" },
    { key: "/fields", icon: <EnvironmentOutlined />, label: "地块管理" },
    { key: "/admin/fields", icon: <EnvironmentOutlined />, label: "全域地块" },
    { key: "/suggestions", icon: <BellOutlined />, label: "决策建议" },
    { key: "/statistics", icon: <BarChartOutlined />, label: "统计分析" },
    { key: "/model", icon: <RobotOutlined />, label: "模型推理" },
    { key: "/admin/users", icon: <UserOutlined />, label: "用户管理" },
    { key: "/admin/config", icon: <SettingOutlined />, label: "系统配置" },
    { key: "/admin/logs", icon: <HistoryOutlined />, label: "操作日志" },
    { key: "/profile", icon: <UserOutlined />, label: "个人设置" },
  ];

  const items = isAdmin ? adminItems : farmerItems;

  return (
    <Menu
      mode="inline"
      selectedKeys={[location.pathname]}
      items={items}
      onClick={({ key }) => navigate(key)}
      style={{
        height: "100%",
        borderRight: 0,
        background: "transparent",
        padding: "12px 8px",
      }}
      theme="light"
      className="light-menu"
    />
  );
};

export default SideMenu;