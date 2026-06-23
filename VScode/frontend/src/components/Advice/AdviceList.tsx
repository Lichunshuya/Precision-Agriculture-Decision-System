import { List } from "antd";
import AdviceCard from "./AdviceCard";
import { Suggestion } from "@/types";

interface Props {
  suggestions: Suggestion[];
  loading?: boolean;
  onExecute?: (id: number) => void;
}

const AdviceList: React.FC<Props> = ({ suggestions, loading }) => (
  <List
    className="agricultural-list"
    loading={loading}
    dataSource={suggestions}
    renderItem={(item) => <AdviceCard suggestion={item} />}
  />
);

export default AdviceList;