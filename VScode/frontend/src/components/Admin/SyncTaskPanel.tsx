import { Button, Card, Alert, message } from "antd";
import { CloudSyncOutlined } from "@ant-design/icons";
import { useState } from "react";
import { adminApi } from "@/api/admin";

const SyncTaskPanel: React.FC = () => {
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await adminApi.triggerSync();
      message.success("同步任务已触发，请稍后查看数据");
    } catch (error) {
      message.error("同步失败");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Card title="遥感数据同步" style={{ marginBottom: 16 }}>
      <Alert
        message="手动触发 GEE Sentinel-2 NDVI 数据同步"
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />
      <Button
        type="primary"
        icon={<CloudSyncOutlined />}
        onClick={handleSync}
        loading={syncing}
      >
        立即同步
      </Button>
    </Card>
  );
};

export default SyncTaskPanel;
