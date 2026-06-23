import { Button, Modal, Form, InputNumber, Input, message } from "antd";
import { useState } from "react";
import { suggestionApi } from "@/api/suggestion";

interface Props {
  suggestionId: number;
  onSuccess?: () => void;
}

const AdviceFeedback: React.FC<Props> = ({ suggestionId, onSuccess }) => {
  const [visible, setVisible] = useState(false);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      await suggestionApi.execute(suggestionId);
      message.success("反馈提交成功");
      setVisible(false);
      onSuccess?.();
    } catch (error) {
      // 表单校验失败或接口错误已处理
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button type="link" onClick={() => setVisible(true)}>
        标记执行
      </Button>
      <Modal
        title="执行反馈"
        open={visible}
        onOk={handleOk}
        onCancel={() => setVisible(false)}
        confirmLoading={loading}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="executedQuantity" label="实际用量">
            <InputNumber
              style={{ width: "100%" }}
              min={0}
              placeholder="请输入实际用量"
            />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} placeholder="可填写执行情况说明" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default AdviceFeedback;
