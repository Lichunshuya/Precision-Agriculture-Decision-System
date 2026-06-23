import {
  Row,
  Col,
  Card,
  Statistic,
  Table,
  Tag,
  Spin,
  Empty,
  Typography,
  Button,
  Upload,
  Modal,
  Form,
  Input,
  InputNumber,
  message,
} from "antd";
import {
  UserOutlined,
  EnvironmentOutlined,
  CloudOutlined,
  LineChartOutlined,
  RobotOutlined,
  UploadOutlined,
  CheckCircleOutlined,
  StopOutlined,
} from "@ant-design/icons";
import { useEffect, useState } from "react";
import { statisticsApi } from "@/api/statistics";
import { suggestionApi } from "@/api/suggestion";
import { ndviApi } from "@/api/ndvi";
import { modelApi } from "@/api/model";
import { useFields } from "@/hooks/useFields";
import { StatisticsDTO, Suggestion, NdviRecord, ModelVersion } from "@/types";
import FieldCompareChart from "@/components/Charts/FieldCompareChart";
import dayjs from "dayjs";
import { theme } from "@/theme";

const { Title } = Typography;

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<StatisticsDTO | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const { fields } = useFields();
  const [compareData, setCompareData] = useState<Record<string, NdviRecord[]>>(
    {},
  );
  const [compareLoading, setCompareLoading] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [models, setModels] = useState<ModelVersion[]>([]);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [uploadConfirmLoading, setUploadConfirmLoading] = useState(false);
  const [uploadForm] = Form.useForm();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    Promise.all([
      statisticsApi.getUserStats(),
      suggestionApi.list({ page: 1, size: 5 }),
    ])
      .then(([statsRes, sugRes]) => {
        setStats(statsRes.data.data);
        setSuggestions(sugRes.data.data.records);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!showCompare || fields.length === 0) return;
    const fetchCompare = async () => {
      setCompareLoading(true);
      try {
        const end = dayjs().format("YYYY-MM-DD");
        const start = dayjs().subtract(30, "day").format("YYYY-MM-DD");
        const result: Record<string, NdviRecord[]> = {};
        const targetFields = fields.slice(0, 5);
        for (const field of targetFields) {
          const res = await ndviApi.getSeries(field.id, start, end);
          result[field.fieldName] = res.data.data;
        }
        setCompareData(result);
      } catch (error) {
        console.error("获取对比数据失败", error);
      } finally {
        setCompareLoading(false);
      }
    };
    fetchCompare();
  }, [showCompare, fields]);

  const fetchModels = async () => {
    setModelsLoading(true);
    try {
      const res = await modelApi.getModels();
      if (res.data.code === 200) {
        setModels(res.data.data);
      }
    } catch {
      console.error("获取模型列表失败");
    } finally {
      setModelsLoading(false);
    }
  };

  useEffect(() => {
    fetchModels();
  }, []);

  const handleActivateModel = async (id: number) => {
    try {
      const res = await modelApi.activateModel(id);
      if (res.data.code === 200) {
        message.success("模型激活成功，已运行时切换");
        fetchModels();
      } else {
        message.error(res.data.message || "激活失败");
      }
    } catch (e) {
      message.error((e as Error)?.message || "网络错误");
    }
  };

  const handleUploadModel = async () => {
    try {
      const values = await uploadForm.validateFields();
      setUploadConfirmLoading(true);
      const res = await modelApi.uploadModel(
        values.file.file,
        values.modelName,
        values.version || "1.0.0",
        values.accuracy,
      );
      if (res.data.code === 200) {
        message.success("模型上传成功");
        setUploadModalVisible(false);
        uploadForm.resetFields();
        fetchModels();
      } else {
        message.error(res.data.message || "上传失败");
      }
    } catch {
      message.error("请完善表单信息");
    } finally {
      setUploadConfirmLoading(false);
    }
  };

  if (loading) {
    return (
      <Spin
        size="large"
        style={{ display: "flex", justifyContent: "center", marginTop: 100 }}
      />
    );
  }

  const modelColumns = [
    {
      title: "模型名称",
      dataIndex: "modelName",
      key: "modelName",
      render: (text: string, record: ModelVersion) => (
        <span>
          <RobotOutlined style={{ marginRight: 8, color: theme.primaryColor }} />
          {text}
          {record.isActive === 1 && (
            <Tag color="green" style={{ marginLeft: 8 }}>当前</Tag>
          )}
        </span>
      ),
    },
    {
      title: "版本",
      dataIndex: "version",
      key: "version",
      width: 80,
    },
    {
      title: "准确率",
      dataIndex: "accuracy",
      key: "accuracy",
      width: 100,
      render: (val: number) => val ? `${(val * 100).toFixed(2)}%` : '-',
    },
    {
      title: "上传时间",
      dataIndex: "uploadTime",
      key: "uploadTime",
      width: 120,
      render: (text: string) => dayjs(text).format("MM-DD HH:mm"),
    },
    {
      title: "状态",
      dataIndex: "isActive",
      key: "isActive",
      width: 80,
      render: (active: number) => (
        <Tag color={active === 1 ? "green" : "default"}>
          {active === 1 ? "已激活" : "未激活"}
        </Tag>
      ),
    },
    {
      title: "操作",
      key: "action",
      width: 100,
      render: (_: any, record: ModelVersion) => (
        <Button
          type="link"
          size="small"
          icon={record.isActive === 1 ? <CheckCircleOutlined /> : <StopOutlined />}
          disabled={record.isActive === 1}
          onClick={() => handleActivateModel(record.id)}
        >
          {record.isActive === 1 ? "已激活" : "激活"}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div className="dashboard-header">
        <Title
          level={isMobile ? 5 : 4}
          style={{ margin: 0, color: theme.textPrimary }}
        >
          管理员工作台
        </Title>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="agricultural-card">
            <div className="agricultural-statistic">
              <Statistic
                title="用户总数"
                value={stats?.totalUsers ?? 0}
                prefix={<UserOutlined style={{ color: theme.primaryColor }} />}
              />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="agricultural-card">
            <div className="agricultural-statistic">
              <Statistic
                title="地块总数"
                value={stats?.totalFields ?? 0}
                prefix={
                  <EnvironmentOutlined style={{ color: theme.primaryColor }} />
                }
              />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="agricultural-card">
            <div className="agricultural-statistic">
              <Statistic
                title="平均 NDVI (近30天)"
                value={stats?.avgNdvi?.toFixed(3) || "-"}
                prefix={<CloudOutlined style={{ color: theme.primaryColor }} />}
              />
            </div>
          </Card>
        </Col>
      </Row>

      <Card
        className="agricultural-card"
        title={
          <span>
            <RobotOutlined style={{ marginRight: 8, color: theme.primaryColor }} />
            <span style={{ color: theme.textPrimary }}>模型管理</span>
          </span>
        }
        extra={
          <Button
            type="primary"
            size="small"
            icon={<UploadOutlined />}
            onClick={() => setUploadModalVisible(true)}
          >
            上传模型
          </Button>
        }
        bodyStyle={{ padding: isMobile ? 8 : 16 }}
      >
        <Table
          dataSource={models}
          rowKey="id"
          columns={modelColumns}
          pagination={false}
          loading={modelsLoading}
          size={isMobile ? "small" : "middle"}
          locale={{ emptyText: "暂无模型，系统启动时将自动注册" }}
        />
      </Card>

      <Card
        className="agricultural-card"
        style={{ marginTop: 24 }}
        bodyStyle={{ padding: isMobile ? 12 : 16 }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <Title
            level={5}
            style={{
              margin: 0,
              color: theme.textPrimary,
              fontSize: isMobile ? 14 : 16,
            }}
          >
            多地块 NDVI 对比
          </Title>
          <Button
            size="small"
            icon={<LineChartOutlined />}
            type={showCompare ? "primary" : "default"}
            onClick={() => setShowCompare(!showCompare)}
          >
            {showCompare ? "收起" : "展开对比"}
          </Button>
        </div>
        {showCompare &&
          (compareLoading ? (
            <div style={{ textAlign: "center", padding: 40 }}>
              <Spin />
            </div>
          ) : Object.keys(compareData).length > 0 ? (
            <FieldCompareChart data={compareData} />
          ) : (
            <Empty
              description="暂无对比数据"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          ))}
      </Card>

      <Card
        className="agricultural-card"
        title={<span style={{ color: theme.textPrimary }}>最新决策建议</span>}
        bodyStyle={{ padding: isMobile ? 8 : 16 }}
      >
        {suggestions.length > 0 ? (
          <Table
            dataSource={suggestions}
            rowKey="id"
            pagination={false}
            className="agricultural-table"
            scroll={{ x: "max-content" }}
            size={isMobile ? "small" : "middle"}
            columns={[
              {
                title: "地块",
                dataIndex: "fieldName",
                width: 100,
                ellipsis: true,
              },
              {
                title: "类型",
                dataIndex: "suggestionType",
                width: 70,
                render: (type: number) =>
                  ["", "灌溉", "施肥", "施药", "收割"][type] || "未知",
              },
              { title: "内容", dataIndex: "content", ellipsis: true },
              {
                title: "状态",
                dataIndex: "status",
                width: 80,
                render: (status: number) => {
                  const map: Record<number, { text: string; color: string }> = {
                    0: { text: "待审核", color: "orange" },
                    1: { text: "已推送", color: "blue" },
                    2: { text: "已执行", color: "green" },
                  };
                  return (
                    <Tag
                      color={map[status]?.color}
                      style={{ fontSize: isMobile ? 12 : 14 }}
                    >
                      {map[status]?.text}
                    </Tag>
                  );
                },
              },
              {
                title: "生成时间",
                dataIndex: "createTime",
                width: 100,
                render: (text: string) => dayjs(text).format("MM-DD HH:mm"),
              },
            ]}
          />
        ) : (
          <Empty description="暂无决策建议" />
        )}
      </Card>

      <Modal
        title="上传模型"
        open={uploadModalVisible}
        onOk={handleUploadModel}
        confirmLoading={uploadConfirmLoading}
        onCancel={() => {
          setUploadModalVisible(false);
          uploadForm.resetFields();
        }}
        destroyOnClose
      >
        <Form form={uploadForm} layout="vertical">
          <Form.Item
            name="modelName"
            label="模型名称"
            rules={[{ required: true, message: "请输入模型名称" }]}
          >
            <Input placeholder="如: ResNet18 + CBAM" />
          </Form.Item>
          <Form.Item
            name="version"
            label="版本号"
            rules={[{ required: true, message: "请输入版本号" }]}
            initialValue="1.0.0"
          >
            <Input placeholder="如: 1.0.0" />
          </Form.Item>
          <Form.Item
            name="accuracy"
            label="准确率"
          >
            <InputNumber
              min={0}
              max={1}
              step={0.0001}
              style={{ width: '100%' }}
              placeholder="如: 0.9381"
            />
          </Form.Item>
          <Form.Item
            name="file"
            label="模型文件"
            rules={[{ required: true, message: "请选择模型文件" }]}
            valuePropName="file"
            getValueFromEvent={(e: any) => {
              if (Array.isArray(e)) return e[0];
              return e?.file;
            }}
          >
            <Upload
              beforeUpload={() => false}
              accept=".onnx"
              maxCount={1}
            >
              <Button icon={<UploadOutlined />}>选择 .onnx 文件</Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
