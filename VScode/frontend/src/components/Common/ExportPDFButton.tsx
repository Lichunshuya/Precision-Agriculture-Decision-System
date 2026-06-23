import { Button } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import { exportToPDF } from "@/utils/export";

interface Props {
  elementId: string;
  filename?: string;
}

const ExportPDFButton: React.FC<Props> = ({ elementId, filename }) => {
  const handleExport = () => {
    exportToPDF(elementId, filename);
  };

  return (
    <Button icon={<DownloadOutlined />} onClick={handleExport}>
      导出报告
    </Button>
  );
};

export default ExportPDFButton;
