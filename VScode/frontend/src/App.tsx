import { Routes, Route, Navigate } from "react-router-dom";
import { App as AntdApp } from "antd"; // 引入 Ant Design App 组件
import AppLayout from "./components/Layout/AppLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import FarmerDashboard from "./pages/FarmerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import FieldMonitor from "./pages/FieldMonitor";
import FieldManage from "./pages/FieldManage";
import Suggestions from "./pages/Suggestions";
import Statistics from "./pages/Statistics";
import UserManage from "./pages/UserManage";
import SystemConfig from "./pages/SystemConfig";
import Profile from "./pages/Profile";
import AdminFieldManage from "./pages/AdminFieldManage";
import SystemLog from "./pages/SystemLog";
import ModelInference from "./pages/ModelInference";
import ErrorBoundary from "./components/Common/ErrorBoundary";
import { useAuth } from "./context/AuthContext";

const PrivateRoute: React.FC<{
  children: React.ReactNode;
  adminOnly?: boolean;
}> = ({ children, adminOnly }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

function App() {
  return (
    <AntdApp>
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route
              path="dashboard"
              element={
                <PrivateRoute>
                  <FarmerDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="monitor"
              element={
                <PrivateRoute>
                  <FieldMonitor />
                </PrivateRoute>
              }
            />
            <Route
              path="fields"
              element={
                <PrivateRoute>
                  <FieldManage />
                </PrivateRoute>
              }
            />
            <Route
              path="suggestions"
              element={
                <PrivateRoute>
                  <Suggestions />
                </PrivateRoute>
              }
            />
            <Route
              path="statistics"
              element={
                <PrivateRoute>
                  <Statistics />
                </PrivateRoute>
              }
            />
            <Route
              path="profile"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            />
            <Route
              path="model"
              element={
                <PrivateRoute>
                  <ModelInference />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/dashboard"
              element={
                <PrivateRoute adminOnly>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/users"
              element={
                <PrivateRoute adminOnly>
                  <UserManage />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/fields"
              element={
                <PrivateRoute adminOnly>
                  <AdminFieldManage />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/config"
              element={
                <PrivateRoute adminOnly>
                  <SystemConfig />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/logs"
              element={
                <PrivateRoute adminOnly>
                  <SystemLog />
                </PrivateRoute>
              }
            />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </ErrorBoundary>
    </AntdApp>
  );
}

export default App;
