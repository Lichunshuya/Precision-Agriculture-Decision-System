import { Card, Form, InputNumber, Button, message, Row, Col, Typography, Spin } from "antd";
import { useState, useEffect } from "react";
import { adminApi } from "@/api/admin";
import { theme } from "@/theme";

const { Title } = Typography;

const SystemConfig: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false);
  const [configLoading, setConfigLoading] = useState(true);

  // 加载当前配置
  useEffect(() => {
    const loadConfig = async () => {
      setConfigLoading(true);
      try {
        const response = await adminApi.getThreshold();
        const config = response.data.data;
        form.setFieldsValue({
          irrigationThreshold: parseFloat(config.irrigationThreshold),
          fertilizationLow: parseFloat(config.fertilizationLow),
          fertilizationHigh: parseFloat(config.fertilizationHigh),
        });
      } catch (error) {
        message.error("加载配置失败，使用默认值");
        // 使用默认值
        form.setFieldsValue({
          irrigationThreshold: 0.3,
          fertilizationLow: 0.4,
          fertilizationHigh: 0.6,
        });
      } finally {
        setConfigLoading(false);
      }
    };
    loadConfig();
  }, [form]);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await adminApi.updateThreshold({
        irrigationThreshold: values.irrigationThreshold.toString(),
        fertilizationLow: values.fertilizationLow.toString(),
        fertilizationHigh: values.fertilizationHigh.toString(),
      });
      message.success("阈值配置已更新");
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncLoading(true);
    try {
      await adminApi.triggerSync();
      message.success("同步任务已触发");
    } finally {
      setSyncLoading(false);
    }
  };

  return (
    <div>
      <div className="dashboard-header">
        <Title level={4} style={{ margin: 0, color: theme.textPrimary }}>
          系统配置
        </Title>
      </div>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            className="agricultural-card"
            title={<span style={{ color: theme.textPrimary }}>NDVI 阈值配置</span>}
          >
            {configLoading ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <Spin size="default" />
              </div>
            ) : (
              <Form form={form} onFinish={onFinish} layout="vertical">
                <Form.Item
                  name="irrigationThreshold"
                  label="灌溉触发阈值"
                  rules={[
                    { required: true, message: '请输入灌溉触发阈值' },
                    {
                      validator: (_, value) => {
                        if (value === undefined || value === null || value === '') {
                          return Promise.reject(new Error('请输入灌溉触发阈值'));
                        }
                        if (value < 0 || value > 1) {
                          return Promise.reject(new Error('阈值范围应在0-1之间'));
                        }
                        return Promise.resolve();
                      }
                    }
                  ]}
                >
                  <InputNumber
                    min={0}
                    max={1}
                    step={0.01}
                    precision={2}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
                <Form.Item
                  name="fertilizationLow"
                  label="施肥阈值下限"
                  rules={[
                    { required: true, message: '请输入施肥阈值下限' },
                    {
                      validator: (_, value) => {
                        if (value === undefined || value === null || value === '') {
                          return Promise.reject(new Error('请输入施肥阈值下限'));
                        }
                        if (value < 0 || value > 1) {
                          return Promise.reject(new Error('阈值范围应在0-1之间'));
                        }
                        return Promise.resolve();
                      }
                    }
                  ]}
                >
                  <InputNumber
                    min={0}
                    max={1}
                    step={0.01}
                    precision={2}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
                <Form.Item
                  name="fertilizationHigh"
                  label="施肥阈值上限"
                  rules={[
                    { required: true, message: '请输入施肥阈值上限' },
                    {
                      validator: (_, value) => {
                        if (value === undefined || value === null || value === '') {
                          return Promise.reject(new Error('请输入施肥阈值上限'));
                        }
                        if (value < 0 || value > 1) {
                          return Promise.reject(new Error('阈值范围应在0-1之间'));
                        }
                        const fertilizationLow = form.getFieldValue('fertilizationLow');
                        if (fertilizationLow !== undefined && fertilizationLow !== null && value <= fertilizationLow) {
                          return Promise.reject(new Error('施肥阈值上限必须大于下限'));
                        }
                        return Promise.resolve();
                      }
                    }
                  ]}
                >
                  <InputNumber
                    min={0}
                    max={1}
                    step={0.01}
                    precision={2}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  className="btn-primary"
                >
                  保存配置
                </Button>
              </Form>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            className="agricultural-card"
            title={<span style={{ color: theme.textPrimary }}>遥感数据同步</span>}
          >
            <p style={{ color: theme.textSecondary, marginBottom: 16 }}>
              手动触发 GEE NDVI 数据同步任务
            </p>
            <Button 
              type="primary"
              className="btn-primary" 
              onClick={handleSync}
              loading={syncLoading}
            >
              立即同步
            </Button>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default SystemConfig;