import { Card, Tag, Space, Typography } from "antd";
import { Suggestion } from "@/types";
import dayjs from "dayjs";

const { Text } = Typography;

interface Props {
  suggestion: Suggestion;
  onExecute?: () => void;
}

const AdviceCard: React.FC<Props> = ({ suggestion }) => {
  const typeMap: Record<number, { text: string; color: string }> = {
    1: { text: "灌溉", color: "blue" },
    2: { text: "施肥", color: "green" },
    3: { text: "施药", color: "orange" },
    4: { text: "收割", color: "volcano" },
  };

  const statusMap: Record<number, { text: string; color: string }> = {
    0: { text: "待审核", color: "orange" },
    1: { text: "已推送", color: "blue" },
    2: { text: "已执行", color: "green" },
  };

  return (
    <Card size="small" style={{ marginBottom: 12 }}>
      <Space direction="vertical" style={{ width: "100%" }}>
        <Space>
          <Tag color={typeMap[suggestion.suggestionType]?.color}>
            {typeMap[suggestion.suggestionType]?.text}
          </Tag>
          <Tag color={statusMap[suggestion.status]?.color}>
            {statusMap[suggestion.status]?.text}
          </Tag>
        </Space>
        <Text strong>{suggestion.content}</Text>
        {suggestion.quantity && (
          <Text type="secondary">
            建议用量：{suggestion.quantity} {suggestion.unit}
          </Text>
        )}
        <Text type="secondary">
          {dayjs(suggestion.suggestionDate).format("YYYY-MM-DD")}
        </Text>
      </Space>
    </Card>
  );
};

export default AdviceCard;
