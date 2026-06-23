import { useEffect, useState } from "react";
import { Table, Tag, Button, Space, App, Card, Typography } from "antd";
import { CheckCircleOutlined } from "@ant-design/icons";
import { suggestionApi } from "@/api/suggestion";
import { Suggestion } from "@/types";
import dayjs from "dayjs";
import { theme } from "@/theme";

const { Title } = Typography;

const Suggestions: React.FC = () => {
  const { message } = App.useApp();
  const [data, setData] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchData = (page = 1, size = 10) => {
    setLoading(true);
    suggestionApi
      .list({ page, size })
      .then((res) => {
        setData(res.data.data.records);
        setPagination({
          ...pagination,
          current: page,
          total: res.data.data.total,
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleExecute = (id: number) => {
    suggestionApi.execute(id).then(() => {
      message.success("已标记为执行");
      fetchData(pagination.current);
    });
  };

  const typeMap: Record<number, string> = {
    1: "灌溉",
    2: "施肥",
    3: "施药",
    4: "收割",
  };
  const statusMap: Record<number, { text: string; color: string }> = {
    0: { text: "待审核", color: "orange" },
    1: { text: "已推送", color: "blue" },
    2: { text: "已执行", color: "green" },
  };

  const columns = [
    { title: "地块", dataIndex: "fieldName", key: "fieldName", width: 100, ellipsis: true },
    {
      title: "建议日期",
      dataIndex: "suggestionDate",
      key: "suggestionDate",
      width: 100,
      render: (text: string) => dayjs(text).format("YYYY-MM-DD"),
    },
    {
      title: "类型",
      dataIndex: "suggestionType",
      key: "type",
      width: 70,
      render: (type: number) => typeMap[type] || "未知",
    },
    { title: "内容", dataIndex: "content", key: "content", ellipsis: true },
    {
      title: "用量",
      key: "quantity",
      width: 100,
      render: (_: any, record: Suggestion) =>
        record.quantity ? `${record.quantity} ${record.unit || ""}` : "-",
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      width: 80,
      render: (status: number) => {
        const s = statusMap[status] || { text: "未知", color: "default" };
        return <Tag color={s.color} style={{ fontSize: isMobile ? 12 : 14 }}>{s.text}</Tag>;
      },
    },
    {
      title: "操作",
      key: "action",
      width: 100,
      render: (_: any, record: Suggestion) => (
        <Space size={isMobile ? "small" : "middle"}>
          {record.status !== 2 && (
            <Button
              size={isMobile ? "small" : "middle"}
              type="link"
              icon={<CheckCircleOutlined />}
              onClick={() => handleExecute(record.id)}
              style={{ padding: isMobile ? "2px 4px" : "4px 8px" }}
            >
              {isMobile ? "" : "标记执行"}
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="dashboard-header">
        <Title level={isMobile ? 5 : 4} style={{ margin: 0, color: theme.textPrimary }}>
          决策建议
        </Title>
      </div>
      <Card className="agricultural-card" bodyStyle={{ padding: isMobile ? 8 : 16 }}>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={isMobile ? false : pagination}
          onChange={({ current, pageSize }) => fetchData(current, pageSize)}
          locale={{ emptyText: "暂无决策建议" }}
          className="agricultural-table"
          scroll={{ x: 'max-content' }}
          size={isMobile ? "small" : "middle"}
        />
      </Card>
    </div>
  );
};

export default Suggestions;