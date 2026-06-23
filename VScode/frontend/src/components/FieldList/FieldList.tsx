import { List, Card, Tag, Space, Button, Popconfirm } from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import { Field } from "@/types";

interface Props {
  fields: Field[];
  loading?: boolean;
  onEdit?: (field: Field) => void;
  onDelete?: (id: number) => void;
  onSelect?: (field: Field) => void;
  selectable?: boolean;
  selectedId?: number | null;
}

const FieldList: React.FC<Props> = ({
  fields,
  loading,
  onEdit,
  onDelete,
  onSelect,
  selectable = false,
  selectedId,
}) => {
  return (
    <List
      loading={loading}
      dataSource={fields}
      grid={{ gutter: 16, column: 1 }}
      renderItem={(field) => (
        <List.Item>
          <Card
            hoverable={selectable}
            style={{
              border: selectedId === field.id ? "2px solid #00b96b" : undefined,
            }}
            onClick={() => selectable && onSelect?.(field)}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Space direction="vertical" size="small">
                <Space>
                  <EnvironmentOutlined />
                  <strong>{field.fieldName}</strong>
                  <Tag color="blue">{field.fieldCode}</Tag>
                </Space>
                <Space>
                  <span>面积: {field.area || "-"} 亩</span>
                  <span>土壤: {field.soilType || "-"}</span>
                  <Tag color={field.status === 1 ? "green" : "default"}>
                    {field.status === 1 ? "种植中" : "休耕"}
                  </Tag>
                </Space>
              </Space>
              {!selectable && (
                <Space>
                  <Button
                    icon={<EditOutlined />}
                    size="small"
                    onClick={() => onEdit?.(field)}
                  >
                    编辑
                  </Button>
                  <Popconfirm
                    title="确认删除？"
                    onConfirm={() => onDelete?.(field.id)}
                  >
                    <Button icon={<DeleteOutlined />} size="small" danger>
                      删除
                    </Button>
                  </Popconfirm>
                </Space>
              )}
            </div>
          </Card>
        </List.Item>
      )}
    />
  );
};

export default FieldList;
