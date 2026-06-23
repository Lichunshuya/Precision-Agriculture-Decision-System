import { Spin } from "antd";

const Loading: React.FC = () => (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "100%",
    }}
  >
    <Spin size="large" />
  </div>
);

export default Loading;
