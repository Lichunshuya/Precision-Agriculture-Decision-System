import { Table, Tag, Card, Typography } from "antd";
import { useEffect, useState } from "react";
import { adminApi } from "@/api/admin";
import dayjs from "dayjs";
import { theme } from "@/theme";

const { Title } = Typography;

const SystemLog: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const fetchLogs = (page = 1, size = 10) => {
    setLoading(true);
    adminApi
      .getOperationLogs({ page, size })
      .then((res) => {
        setLogs(res.data.data.records);
        setPagination({
          ...pagination,
          current: page,
          total: res.data.data.total,
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const columns = [
    { title: "操作人", dataIndex: "username" },
    { title: "操作类型", dataIndex: "operation" },
    { title: "IP地址", dataIndex: "ip" },
    {
      title: "操作时间",
      dataIndex: "createTime",
      render: (text: string) => dayjs(text).format("YYYY-MM-DD HH:mm:ss"),
    },
    {
      title: "状态",
      dataIndex: "status",
      render: (status: number) => (
        <Tag color={status === 1 ? "success" : "error"}>
          {status === 1 ? "成功" : "失败"}
        </Tag>
      ),
    },
  ];

  return (
    <div>
      <div className="dashboard-header">
        <Title level={4} style={{ margin: 0, color: theme.textPrimary }}>
          操作日志
        </Title>
      </div>
      <Card className="agricultural-card">
        <Table
          columns={columns}
          dataSource={logs}
          rowKey="id"
          loading={loading}
          pagination={pagination}
          onChange={({ current, pageSize }) => fetchLogs(current, pageSize)}
          locale={{ emptyText: "暂无操作日志" }}
          className="agricultural-table"
        />
      </Card>
    </div>
  );
};

export default SystemLog;