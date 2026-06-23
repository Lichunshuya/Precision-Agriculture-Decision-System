import { Form, InputNumber, Button, Card, message } from "antd";
import { useState } from "react";
import { adminApi } from "@/api/admin";

const ThresholdConfig: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await adminApi.updateThreshold({
        irrigationThreshold: values.irrigationThreshold.toString(),
        fertilizationLow: values.fertilizationLow.toString(),
        fertilizationHigh: values.fertilizationHigh.toString(),
      });
      message.success("配置已更新");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="NDVI阈值配置" style={{ maxWidth: 500 }}>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          irrigationThreshold: 0.3,
          fertilizationLow: 0.4,
          fertilizationHigh: 0.6,
        }}
      >
        <Form.Item
          name="irrigationThreshold"
          label="灌溉触发阈值"
          rules={[{ required: true }]}
        >
          <InputNumber min={0} max={1} step={0.01} style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item
          name="fertilizationLow"
          label="施肥阈值下限"
          rules={[{ required: true }]}
        >
          <InputNumber min={0} max={1} step={0.01} style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item
          name="fertilizationHigh"
          label="施肥阈值上限"
          rules={[{ required: true }]}
        >
          <InputNumber min={0} max={1} step={0.01} style={{ width: "100%" }} />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={loading}>
          保存配置
        </Button>
      </Form>
    </Card>
  );
};

export default ThresholdConfig;
