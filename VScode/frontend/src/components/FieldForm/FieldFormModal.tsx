import {
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Button,
  Space,
  App,
} from "antd";
import { useEffect, useState } from "react";
import { fieldApi } from "@/api/field";
import { Field, User } from "@/types";
import dayjs from "dayjs";
import { theme } from "@/theme";

interface Props {
  visible: boolean;
  initialValues: Field | null;
  users?: User[];
  isAdmin?: boolean;
  defaultBoundary?: string;
  onCancel: () => void;
  onSuccess: () => void;
}

const FieldFormModal: React.FC<Props> = ({
  visible,
  initialValues,
  users = [],
  isAdmin = false,
  defaultBoundary,
  onCancel,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const { message } = App.useApp();

  const parseBoundary = (boundary: any): string => {
    if (!boundary) {
      return JSON.stringify(
        {
          type: "Polygon",
          coordinates: [
            [
              [120.0, 30.0],
              [120.1, 30.0],
              [120.1, 30.1],
              [120.0, 30.1],
              [120.0, 30.0],
            ],
          ],
        }
      );
    }
    if (typeof boundary === "string") {
      try {
        const parsed = JSON.parse(boundary);
        return JSON.stringify(parsed);
      } catch {
        return boundary;
      }
    }
    if (typeof boundary === "object") {
      return JSON.stringify(boundary);
    }
    return String(boundary);
  };

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue({
        ...initialValues,
        plantingDate: initialValues.plantingDate
          ? dayjs(initialValues.plantingDate)
          : null,
        expectedHarvestDate: initialValues.expectedHarvestDate
          ? dayjs(initialValues.expectedHarvestDate)
          : null,
        boundary: parseBoundary(initialValues.boundary),
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        boundary: defaultBoundary || JSON.stringify(
          {
            type: "Polygon",
            coordinates: [
              [
                [120.0, 30.0],
                [120.1, 30.0],
                [120.1, 30.1],
                [120.0, 30.1],
                [120.0, 30.0],
              ],
            ],
          },
          null,
          2,
        ),
        status: 1,
      });
    }
  }, [initialValues, form, defaultBoundary]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      
      // 验证并清理 boundary 数据
      let boundary = values.boundary;
      try {
        // 尝试解析为 JSON 以验证格式
        const parsedBoundary = JSON.parse(boundary);
        // 重新序列化以去除多余的空格和缩进
        boundary = JSON.stringify(parsedBoundary);
        console.log('Boundary 格式验证成功:', parsedBoundary);
      } catch (e) {
        console.error('Boundary 格式错误:', e);
        message.error('边界数据格式错误，请输入有效的 GeoJSON');
        setLoading(false);
        return;
      }
      
      const payload = {
        ...values,
        plantingDate: values.plantingDate?.format("YYYY-MM-DD"),
        expectedHarvestDate: values.expectedHarvestDate?.format("YYYY-MM-DD"),
        boundary: boundary,
      };
      
      console.log('提交数据:', {
        id: initialValues?.id,
        payload: payload
      });
      
      if (initialValues?.id) {
        console.log('调用 update 接口，ID:', initialValues.id);
        await fieldApi.update(initialValues.id, payload);
        message.success("更新成功");
      } else {
        console.log('调用 create 接口');
        await fieldApi.create(payload);
        message.success("创建成功");
      }
      onSuccess();
    } catch (error: any) {
      console.error('提交失败:', error);
      if (error.message) {
        message.error(error.message);
      } else {
        message.error('操作失败，请重试');
      }
    } finally {
      setLoading(false);
    }
  };

  const modalFooter = (
    <div style={{ textAlign: "right" }}>
      <Space>
        <Button onClick={onCancel}>取消</Button>
        <Button
          type="primary"
          loading={loading}
          onClick={handleSubmit}
          className="btn-primary"
        >
          {initialValues ? "更新" : "创建"}
        </Button>
      </Space>
    </div>
  );

  return (
    <Modal
      title={initialValues ? "编辑地块" : "新增地块"}
      open={visible}
      onCancel={onCancel}
      destroyOnHidden
      width={600}
      footer={modalFooter}
      className="agricultural-modal"
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="fieldCode"
          label="地块编码"
          rules={[{ required: true, message: "请输入地块编码" }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          name="fieldName"
          label="地块名称"
          rules={[{ required: true, message: "请输入地块名称" }]}
        >
          <Input />
        </Form.Item>

        {isAdmin && (
          <Form.Item
            name="userId"
            label="所属农户"
            rules={[{ required: true, message: "请选择农户" }]}
          >
            <Select
              placeholder="选择农户"
              options={users.map((u) => ({
                label: u.realName || u.username,
                value: u.id,
              }))}
            />
          </Form.Item>
        )}

        <Form.Item name="area" label="面积(亩)">
          <InputNumber min={0} step={0.1} style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item name="soilType" label="土壤类型">
          <Input placeholder="如：壤土、砂土、黏土" />
        </Form.Item>
        <Form.Item name="cropTypeId" label="作物类型">
          <Select
            placeholder="选择作物"
            options={[
              { label: "小麦", value: 1 },
              { label: "玉米", value: 2 },
              { label: "水稻", value: 3 },
              { label: "大豆", value: 4 },
            ]}
          />
        </Form.Item>
        <Form.Item name="plantingDate" label="播种日期">
          <DatePicker style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item name="expectedHarvestDate" label="预计收获日期">
          <DatePicker style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item name="status" label="状态" initialValue={1}>
          <Select
            options={[
              { label: "种植中", value: 1 },
              { label: "休耕", value: 0 },
            ]}
          />
        </Form.Item>
        <Form.Item
          name="boundary"
          label="地块边界 (GeoJSON)"
          rules={[{ required: true, message: "请输入边界数据" }]}
          tooltip="支持GeoJSON格式的Polygon"
        >
          <Input.TextArea rows={6} style={{ fontFamily: "monospace" }} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default FieldFormModal;