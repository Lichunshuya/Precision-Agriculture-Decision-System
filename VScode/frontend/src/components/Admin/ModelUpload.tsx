import { Upload, Button, message, Form, Input, Modal, Space } from "antd";
import { UploadOutlined, CloudUploadOutlined } from "@ant-design/icons";
import { useState } from "react";
import { modelApi } from "@/api/model";

const ModelUpload: React.FC = () => {
  const [uploading, setUploading] = useState(false);
  const [form] = Form.useForm();
  const [file, setFile] = useState<File | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      message.warning("请先选择模型文件");
      return;
    }
    try {
      const values = await form.validateFields();
      setUploading(true);
      await modelApi.uploadModel(file, values.modelName, values.version);
      message.success("模型上传成功");
      setModalVisible(false);
      setFile(null);
      form.resetFields();
    } catch (error) {
      // 错误已由拦截器处理
    } finally {
      setUploading(false);
    }
  };

  const beforeUpload = (file: File) => {
    const isValidType =
      file.name.endsWith(".onnx") || file.name.endsWith(".pth");
    if (!isValidType) {
      message.error("只支持 .onnx 或 .pth 格式的模型文件");
      return Upload.LIST_IGNORE;
    }
    setFile(file);
    return false; // 阻止自动上传
  };

  return (
    <>
      <Button
        icon={<CloudUploadOutlined />}
        onClick={() => setModalVisible(true)}
      >
        上传模型
      </Button>
      <Modal
        title="上传新模型"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setFile(null);
          form.resetFields();
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="modelName"
            label="模型名称"
            rules={[{ required: true, message: "请输入模型名称" }]}
          >
            <Input placeholder="例如：crop_classification" />
          </Form.Item>
          <Form.Item
            name="version"
            label="版本号"
            rules={[{ required: true, message: "请输入版本号" }]}
          >
            <Input placeholder="例如：v1.0.0" />
          </Form.Item>
          <Form.Item label="模型文件" required>
            <Upload
              beforeUpload={beforeUpload}
              fileList={
                file
                  ? [
                      {
                        uid: "-1",
                        name: file.name,
                        status: "done",
                      },
                    ]
                  : []
              }
              onRemove={() => setFile(null)}
              maxCount={1}
            >
              <Button icon={<UploadOutlined />}>选择文件</Button>
            </Upload>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" loading={uploading} onClick={handleUpload}>
                确认上传
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default ModelUpload;
