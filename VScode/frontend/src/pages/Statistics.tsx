import { useEffect, useState } from "react";
import { Card, Row, Col, Statistic, Spin, Empty, Result, Button, Typography } from "antd";
import StatisticsChart from "@/components/Charts/StatisticsChart";
import { statisticsApi } from "@/api/statistics";
import { StatisticsDTO } from "@/types";
import { theme } from "@/theme";

const { Title } = Typography;

const Statistics: React.FC = () => {
  const [stats, setStats] = useState<StatisticsDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchStats = () => {
    setLoading(true);
    setError(null);
    statisticsApi
      .getUserStats()
      .then((res) => {
        setStats(res.data.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("统计接口错误", err);
        setError("数据加载失败，请稍后重试");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <Spin
        size="large"
        style={{ display: "flex", justifyContent: "center", marginTop: 100 }}
      />
    );
  }

  if (error) {
    return (
      <Result
        status="error"
        title="加载失败"
        subTitle={error}
        extra={
          <Button className="btn-primary" onClick={fetchStats}>
            重试
          </Button>
        }
      />
    );
  }

  if (!stats) {
    return <Empty description="暂无统计数据" style={{ marginTop: 100 }} />;
  }

  const cropData = stats.cropDistribution || {};
  const suggestionData = stats.suggestionStatusStats || {};

  const cropChartData = Object.entries(cropData).map(([name, value]) => ({
    name,
    value: value as number,
  }));

  const suggestionChartData = Object.entries(suggestionData).map(([name, value]) => ({
    name,
    value: value as number,
  }));

  return (
    <div>
      <div className="dashboard-header">
        <Title level={isMobile ? 5 : 4} style={{ margin: 0, color: theme.textPrimary }}>
          统计分析
        </Title>
      </div>

      <Row gutter={[12, 12]} style={{ marginBottom: isMobile ? 12 : 24 }}>
        <Col xs={12} sm={12} lg={6}>
          <Card className="agricultural-card" bodyStyle={{ padding: isMobile ? 12 : 16 }}>
            <div className="agricultural-statistic">
              <Statistic
                title={<span style={{ fontSize: isMobile ? 12 : 14 }}>平均 NDVI (近30天)</span>}
                value={stats.avgNdvi?.toFixed(3) || "-"}
                prefix={
                  <span style={{ color: theme.primaryColor, fontSize: isMobile ? 18 : 24 }}>🌱</span>
                }
                valueStyle={{ fontSize: isMobile ? 18 : 28 }}
              />
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={12} lg={6}>
          <Card className="agricultural-card" bodyStyle={{ padding: isMobile ? 12 : 16 }}>
            <div className="agricultural-statistic">
              <Statistic
                title={<span style={{ fontSize: isMobile ? 12 : 14 }}>地块总数</span>}
                value={stats.totalFields || 0}
                prefix={
                  <span style={{ color: theme.primaryColor, fontSize: isMobile ? 18 : 24 }}>📍</span>
                }
                valueStyle={{ fontSize: isMobile ? 18 : 28 }}
              />
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[12, 12]}>
        <Col xs={24} lg={12}>
          <Card
            className="agricultural-card"
            title={<span style={{ color: theme.textPrimary, fontSize: isMobile ? 14 : 16 }}>作物分布</span>}
            bodyStyle={{ padding: isMobile ? 12 : 16 }}
          >
            {cropChartData.length > 0 ? (
              <StatisticsChart
                type="bar"
                data={cropChartData}
                title=""
              />
            ) : (
              <Empty description="暂无作物数据，请先添加地块并关联作物" />
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            className="agricultural-card"
            title={<span style={{ color: theme.textPrimary, fontSize: isMobile ? 14 : 16 }}>建议状态统计</span>}
            bodyStyle={{ padding: isMobile ? 12 : 16 }}
          >
            {suggestionChartData.length > 0 ? (
              <StatisticsChart
                type="pie"
                data={suggestionChartData}
                title=""
              />
            ) : (
              <Empty description="暂无建议数据，请先生成决策建议" />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Statistics;