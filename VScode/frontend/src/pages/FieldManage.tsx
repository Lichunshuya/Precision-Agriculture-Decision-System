import { Table, Button, Space, Modal, App, Card, Typography, Upload, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import { fieldApi } from "@/api/field";
import { modelApi } from "@/api/model";
import { Field } from "@/types";
import FieldFormModal from "@/components/FieldForm/FieldFormModal";
import { theme } from "@/theme";

const { Title } = Typography;

const FieldManage: React.FC = () => {
  const { message } = App.useApp();
  const [data, setData] = useState<Field[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingField, setEditingField] = useState<Field | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchData = () => {
    setLoading(true);
    fieldApi
      .list({ page: 1, size: 100 })
      .then((res) => setData(res.data.data.records))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = (id: number) => {
    Modal.confirm({
      title: "确认删除",
      content: "删除后数据不可恢复，确定要删除该地块吗？",
      onOk: () =>
        fieldApi.delete(id).then(() => {
          message.success("删除成功");
          fetchData();
        }),
    });
  };

  const columns = [
    { title: "编码", dataIndex: "fieldCode", width: 100, ellipsis: true },
    { title: "名称", dataIndex: "fieldName", width: 100, ellipsis: true },
    { title: "面积(亩)", dataIndex: "area", width: 80, ellipsis: true },
    { title: "土壤类型", dataIndex: "soilType", width: 80, ellipsis: true },
    {
      title: "状态",
      dataIndex: "status",
      width: 80,
      render: (status: number) => (status === 1 ? "种植中" : "休耕"),
    },
    {
      title: "操作",
      width: 150,
      render: (_: any, record: Field) => {
        const handleUpload = async (file: any) => {
          try {
            const response = await modelApi.classifyAndUpdate(record.id, file);
            if (response.data.code === 200) {
              const { cropName, confidence } = response.data.data;
              message.success(`分类成功：${cropName}（置信度: ${(confidence * 100).toFixed(1)}%）`);
              fetchData();
            } else {
              message.error(response.data.message || '分类失败');
            }
          } catch (error) {
            message.error('网络错误，请稍后重试');
          }
          return false;
        };

        const beforeUpload = (file: any) => {
          const isImage = file.type.startsWith('image/');
          if (!isImage) {
            message.error('只能上传图片文件！');
            return false;
          }
          const isLt2M = file.size / 1024 / 1024 < 2;
          if (!isLt2M) {
            message.error('图片大小不能超过2MB！');
            return false;
          }
          return true;
        };

        return (
          <Space size={isMobile ? "small" : "middle"}>
            <Button
              size={isMobile ? "small" : "middle"}
              icon={<EditOutlined />}
              onClick={() => {
                setEditingField(record);
                setModalVisible(true);
              }}
            />
            <Upload
              name="file"
              beforeUpload={beforeUpload}
              customRequest={({ file }) => handleUpload(file)}
              showUploadList={false}
              maxCount={1}
            >
              <Button
                size={isMobile ? "small" : "middle"}
                icon={<UploadOutlined />}
              >
                分类
              </Button>
            </Upload>
            <Button
              size={isMobile ? "small" : "middle"}
              icon={<DeleteOutlined />}
              danger
              onClick={() => handleDelete(record.id)}
            />
          </Space>
        );
      },
    },
  ];

  return (
    <div>
      <div className="dashboard-header">
        <Title level={isMobile ? 5 : 4} style={{ margin: 0, color: theme.textPrimary }}>
          地块管理
        </Title>
        <Space>
          <Button
            className="btn-primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingField(null);
              setModalVisible(true);
            }}
          >
            {isMobile ? "新增" : "新增地块"}
          </Button>
        </Space>
      </div>
      <Card className="agricultural-card" bodyStyle={{ padding: isMobile ? 8 : 16 }}>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          className="agricultural-table"
          scroll={{ x: 'max-content' }}
          size={isMobile ? "small" : "middle"}
          pagination={isMobile ? false : { pageSize: 10 }}
        />
      </Card>
      <FieldFormModal
        visible={modalVisible}
        initialValues={editingField}
        onCancel={() => {
          setModalVisible(false);
        }}
        onSuccess={() => {
          setModalVisible(false);
          fetchData();
        }}
      />
    </div>
  );
};

export default FieldManage;