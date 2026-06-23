import {
  Row,
  Col,
  Card,
  Statistic,
  List,
  Typography,
  Space,
  Button,
  Tag,
  Divider,
  Badge,
  Select,
} from "antd";
import type { SelectProps } from "antd";
const { Option } = Select;
import {
  EnvironmentOutlined,
  BellOutlined,
  LineChartOutlined,
  AlertOutlined,
  FieldTimeOutlined,
  BarChartOutlined,
  PieChartOutlined,
  ChromeOutlined,
  CloudOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/context/AuthContext";
import { useFields } from "@/hooks/useFields";
import { useEffect, useState } from "react";
import {
  suggestionApi,
  statisticsApi,
  weatherApi,
  fieldApi,
  ndviApi,
} from "@/api";
import {
  Suggestion,
  StatisticsDTO,
  WeatherRecord,
  SoilRecord,
  NdviRecord,
} from "@/types";
import dayjs from "dayjs";
import { theme } from "@/theme";
import FarmMap from "@/components/Map/FarmMap";
import ReactECharts from "echarts-for-react";

const { Title, Text } = Typography;

const FarmerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { fields } = useFields();
  const [recentSuggestions, setRecentSuggestions] = useState<Suggestion[]>([]);
  const [statistics, setStatistics] = useState<StatisticsDTO | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherRecord[]>([]);
  const [soilData, setSoilData] = useState<SoilRecord[]>([]);
  const [ndviData, setNdviData] = useState<NdviRecord[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  // 作物生长指数面板的状态
  const [selectedFieldId, setSelectedFieldId] = useState<number | null>(null);
  const [timeRange, setTimeRange] = useState<string>("30"); // 30, 60, 90 天
  const [viewMode, setViewMode] = useState<string>("time"); // time, field

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    suggestionApi.list({ page: 1, size: 5 }).then((res) => {
      setRecentSuggestions(res.data.data.records);
    });
  }, []);

  useEffect(() => {
    statisticsApi.getUserStats().then((res) => {
      setStatistics(res.data.data);
    });
  }, []);

  useEffect(() => {
    const getCenterFromBoundary = (boundary: string | null) => {
      if (!boundary) return { lat: 31.0, lon: 121.0 };
      try {
        const geo = JSON.parse(boundary);
        const coords = geo.coordinates[0];
        const lats = coords.map((c: number[]) => c[1]);
        const lngs = coords.map((c: number[]) => c[0]);
        return {
          lat: (Math.min(...lats) + Math.max(...lats)) / 2,
          lon: (Math.min(...lngs) + Math.max(...lngs)) / 2,
        };
      } catch {
        return { lat: 31.0, lon: 121.0 };
      }
    };

    // 获取第一个地块的天气和土壤数据作为示例
    if (fields.length > 0) {
      const firstField = fields[0];
      const center = getCenterFromBoundary(firstField.boundary);
      weatherApi.getForecast(center.lat, center.lon, 7).then((res: any) => {
        const rawData = JSON.parse(res.data.data.raw);
        const forecastData = rawData.daily
          ? rawData.daily.time.map((date: string, index: number) => ({
              recordDate: date,
              avgTemp:
                rawData.daily.temperature_2m_mean?.[index] ||
                rawData.daily.temperature_2m_max?.[index] ||
                0,
              precipitation: rawData.daily.precipitation_sum?.[index] || 0,
              sunshineHours:
                (rawData.daily.sunshine_duration?.[index] || 0) / 3600,
            }))
          : [];
        setWeatherData(forecastData);
      });

      // 获取土壤数据
      fieldApi
        .getSoilRecords(firstField.id, { page: 1, size: 10 })
        .then((res: any) => {
          setSoilData(res.data.data.records);
        });

      // 获取NDVI数据
      const endDate = dayjs().format("YYYY-MM-DD");
      const startDate = dayjs().subtract(6, "month").format("YYYY-MM-DD");
      ndviApi.getSeries(firstField.id, startDate, endDate).then((res: any) => {
        setNdviData(res.data.data || []);
        setSelectedFieldId(firstField.id);
      });
    }
  }, [fields]);

  // 当选择的地块、时间范围或视图模式变化时，重新获取NDVI数据
  useEffect(() => {
    if (selectedFieldId) {
      const endDate = dayjs().format("YYYY-MM-DD");
      const startDate = dayjs()
        .subtract(parseInt(timeRange), "day")
        .format("YYYY-MM-DD");
      ndviApi
        .getSeries(selectedFieldId, startDate, endDate)
        .then((res: any) => {
          setNdviData(res.data.data || []);
        });
    }
  }, [selectedFieldId, timeRange, viewMode]);

  // 渲染地块选择器
  const renderFieldSelector = () => {
    if (viewMode !== "field" || fields.length === 0) return null;
    return (
      <div style={{ marginBottom: 12, marginTop: -8 }}>
        <Select
          size="small"
          style={{ width: "100%" }}
          value={selectedFieldId}
          onChange={(value) => setSelectedFieldId(value)}
          placeholder="选择地块"
        >
          {fields.map((field) => (
            <Option key={field.id} value={field.id}>
              {field.fieldName}
            </Option>
          ))}
        </Select>
      </div>
    );
  };

  const typeTagColor: Record<number, string> = {
    1: "blue",
    2: "green",
    3: "orange",
    4: "red",
  };

  const typeText: Record<number, string> = {
    1: "灌溉",
    2: "施肥",
    3: "施药",
    4: "收割",
  };

  return (
    <div>
      {/* 顶部状态卡片 */}
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={6} lg={4}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{ padding: 16 }}
          >
            <Statistic
              title="地块数量"
              value={statistics?.totalFields || 0}
              suffix="个"
              prefix={<EnvironmentOutlined style={{ color: "#52C41A" }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6} lg={4}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{ padding: 16 }}
          >
            <Statistic
              title="平均土壤湿度"
              value={
                statistics?.avgSoilMoisture
                  ? Math.round(statistics.avgSoilMoisture)
                  : 0
              }
              suffix="%"
              prefix={<CloudOutlined style={{ color: "#1890FF" }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6} lg={4}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{ padding: 16 }}
          >
            <Statistic
              title="30cm土壤湿度"
              value={
                statistics?.avgSoilMoisture30cm
                  ? Math.round(statistics.avgSoilMoisture30cm)
                  : 0
              }
              suffix="%"
              precision={0}
              prefix={<ChromeOutlined style={{ color: "#FAAD14" }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6} lg={4}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{ padding: 16 }}
          >
            <Statistic
              title="预测降雨量"
              value={statistics?.predictedRainfall ? Number(statistics.predictedRainfall).toFixed(2) : "0.00"}
              suffix="mm"
              prefix={<CloudOutlined style={{ color: "#1890FF" }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6} lg={4}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{ padding: 16 }}
          >
            <Statistic
              title="未读建议"
              value={statistics?.unreadSuggestions || 0}
              prefix={<BellOutlined style={{ color: "#FF4D4F" }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6} lg={4}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{ padding: 16 }}
          >
            <Statistic
              title="预警地块"
              value={statistics?.warningFields || 0}
              prefix={<AlertOutlined style={{ color: "#FF7875" }} />}
            />
          </Card>
        </Col>
      </Row>

      {/* 数据面板区域  */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {/* 土壤湿度面板 */}
        <Col xs={24} lg={8}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{ height: 340 }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <Title level={5} style={{ margin: 0, color: theme.textPrimary }}>
                土壤湿度
              </Title>
              <Button
                size="small"
                type="primary"
                style={{ backgroundColor: "#1890FF" }}
              >
                土壤湿度
              </Button>
            </div>
            <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
              <div style={{ textAlign: "center" }}>
                <Text style={{ color: theme.textAuxiliary, fontSize: 12 }}>
                  当前湿度
                </Text>
                <div style={{ marginTop: 4 }}>
                  <Text
                    style={{
                      color:
                        soilData[0]?.soilMoisture10cm !== undefined &&
                        soilData[0]?.soilMoisture10cm < 30
                          ? "#FF4D4F"
                          : "#52C41A",
                      fontSize: 24,
                      fontWeight: 600,
                    }}
                  >
                    {soilData[0]?.soilMoisture10cm !== undefined
                      ? `${soilData[0].soilMoisture10cm}%`
                      : "--"}
                  </Text>
                </div>
                <Tag
                  color={
                    soilData[0]?.soilMoisture10cm !== undefined &&
                    soilData[0]?.soilMoisture10cm < 30
                      ? "red"
                      : "green"
                  }
                  style={{ marginTop: 4 }}
                >
                  {soilData[0]?.soilMoisture10cm !== undefined &&
                  soilData[0]?.soilMoisture10cm < 30
                    ? "偏低"
                    : "正常范围"}
                </Tag>
              </div>
              <div style={{ textAlign: "center" }}>
                <Text style={{ color: theme.textAuxiliary, fontSize: 12 }}>
                  本周平均
                </Text>
                <div style={{ marginTop: 4 }}>
                  <Text
                    style={{
                      color: "#52C41A",
                      fontSize: 24,
                      fontWeight: 600,
                    }}
                  >
                    {soilData.length > 0
                      ? `${Math.round(soilData.reduce((sum, d) => sum + (d.soilMoisture10cm ?? 0), 0) / soilData.length)}%`
                      : "--"}
                  </Text>
                </div>
                <Tag color="green" style={{ marginTop: 4 }}>
                  {soilData.length > 0 ? "稳定" : "暂无数据"}
                </Tag>
              </div>
            </div>
            <div style={{ height: 150 }}>
              <ReactECharts
                option={{
                  backgroundColor: "transparent",
                  xAxis: {
                    type: "category",
                    data: soilData
                      .slice(0, 7)
                      .map((d) => dayjs(d.recordDate).format("MM-DD")),
                    axisLine: { lineStyle: { color: "#E5E6EB" } },
                    axisLabel: { color: "#86909C", fontSize: 10 },
                  },
                  yAxis: {
                    type: "value",
                    min: 0,
                    max: 100,
                    axisLine: { show: false },
                    axisLabel: { color: "#86909C", fontSize: 10 },
                    splitLine: { lineStyle: { color: "#F0F0F0" } },
                  },
                  series: [
                    {
                      data: soilData.slice(0, 7).map((d) => d.soilMoisture10cm),
                      type: "bar",
                      itemStyle: { color: "#52C41A" },
                      barWidth: "40%",
                    },
                  ],
                  grid: {
                    left: 30,
                    right: 20,
                    top: 10,
                    bottom: 20,
                    containLabel: true,
                  },
                }}
                style={{ height: "100%", width: "100%" }}
              />
            </div>
          </Card>
        </Col>

        {/* 作物生长指数面板 */}
        <Col xs={24} lg={8}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{
              height: 340,
              padding: 16,
              borderRadius: 8,
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <Title
                level={5}
                style={{ margin: 0, color: theme.textPrimary, fontWeight: 600 }}
              >
                作物生长指数
              </Title>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                <Button
                  size="small"
                  type={viewMode === "field" ? "primary" : "default"}
                  onClick={() => setViewMode("field")}
                  style={{ padding: "4px 8px" }}
                >
                  按地块
                </Button>
                <Button
                  size="small"
                  type={viewMode === "time" ? "primary" : "default"}
                  onClick={() => setViewMode("time")}
                  style={{ padding: "4px 8px" }}
                >
                  按时间
                </Button>
              </div>
            </div>
            {renderFieldSelector()}
            <div style={{ height: 200, marginTop: 20 }}>
              <ReactECharts
                option={{
                  backgroundColor: "transparent",
                  xAxis: {
                    type: "category",
                    data: ndviData
                      .slice(0, 12)
                      .map((d) => dayjs(d.recordDate).format("MM-DD")),
                    axisLine: { lineStyle: { color: "#E5E6EB" } },
                    axisLabel: {
                      color: "#86909C",
                      fontSize: 10,
                      rotate: 45,
                      margin: 12,
                    },
                  },
                  yAxis: {
                    type: "value",
                    min: 0,
                    max: 1,
                    axisLine: { show: false },
                    axisLabel: {
                      color: "#86909C",
                      fontSize: 10,
                      formatter: "{value}",
                    },
                    splitLine: {
                      lineStyle: {
                        color: "#F0F0F0",
                        type: "dashed",
                      },
                    },
                  },
                  series: [
                    {
                      data: ndviData.slice(0, 12).map((d) => d.ndviValue),
                      type: "line",
                      smooth: true,
                      itemStyle: {
                        color: "#1890FF",
                        borderWidth: 2,
                      },
                      lineStyle: {
                        width: 2,
                        shadowColor: "rgba(24, 144, 255, 0.3)",
                        shadowBlur: 10,
                        shadowOffsetY: 5,
                      },
                      symbol: "circle",
                      symbolSize: 8,
                      areaStyle: {
                        color: {
                          type: "linear",
                          x: 0,
                          y: 0,
                          x2: 0,
                          y2: 1,
                          colorStops: [
                            { offset: 0, color: "rgba(24, 144, 255, 0.3)" },
                            { offset: 1, color: "rgba(24, 144, 255, 0.05)" },
                          ],
                        },
                      },
                    },
                  ],
                  grid: {
                    left: 30,
                    right: 20,
                    top: 20,
                    bottom: 0,
                    containLabel: true,
                  },
                  tooltip: {
                    trigger: "axis",
                    formatter: "NDVI: {c}",
                    backgroundColor: "rgba(255, 255, 255, 0.9)",
                    borderColor: "#1890FF",
                    borderWidth: 1,
                    textStyle: {
                      color: "#333",
                    },
                  },
                }}
                style={{ height: "100%", width: "100%" }}
              />
            </div>
          </Card>
        </Col>

        {/* 灌溉建议面板 */}
        <Col xs={24} lg={8}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{ height: 340 }}
          >
            <Title
              level={5}
              style={{
                margin: 0,
                color: theme.textPrimary,
                marginBottom: 12,
              }}
            >
              灌溉建议
            </Title>
            <div style={{ height: 220 }}>
              <ReactECharts
                option={{
                  backgroundColor: "transparent",
                  xAxis: {
                    type: "category",
                    data: weatherData
                      .slice(0, 7)
                      .map((d) => dayjs(d.recordDate).format("MM-DD")),
                    axisLine: { lineStyle: { color: "#E5E6EB" } },
                    axisLabel: { color: "#86909C", fontSize: 10 },
                  },
                  yAxis: {
                    type: "value",
                    name: "mm",
                    axisLine: { show: false },
                    axisLabel: { color: "#86909C", fontSize: 10 },
                    splitLine: { lineStyle: { color: "#F0F0F0" } },
                  },
                  series: [
                    {
                      data: weatherData.slice(0, 7).map((d) => d.precipitation),
                      type: "bar",
                      itemStyle: { color: "#1890FF" },
                      barWidth: "40%",
                    },
                  ],
                  grid: {
                    left: 40,
                    right: 20,
                    top: 10,
                    bottom: 20,
                    containLabel: true,
                  },
                  tooltip: {
                    trigger: "axis",
                    formatter: "降水量: {c} mm",
                  },
                }}
                style={{ height: "100%", width: "100%" }}
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* 底部数据面板 */}
      <Row gutter={[16, 16]}>
        {/* 最新决策建议 */}
        <Col xs={24} lg={24}>
          <Card className="agricultural-card" hoverable>
            <Title
              level={5}
              style={{ margin: 0, color: theme.textPrimary, marginBottom: 16 }}
            >
              最新决策建议
            </Title>
            <List
              dataSource={recentSuggestions}
              renderItem={(item) => (
                <List.Item
                  style={{
                    borderBottom: `1px solid ${theme.borderColor}`,
                    padding: "12px 0",
                    cursor: "pointer",
                  }}
                >
                  <List.Item.Meta
                    title={
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <Tag color={typeTagColor[item.suggestionType]}>
                          {typeText[item.suggestionType]}
                        </Tag>
                        <Text
                          style={{ color: theme.textPrimary, fontWeight: 500 }}
                        >
                          {item.fieldName}
                        </Text>
                      </div>
                    }
                    description={
                      <div style={{ marginTop: 8 }}>
                        <Text style={{ color: theme.textSecondary }}>
                          {item.content}
                        </Text>
                        <div
                          style={{
                            marginTop: 4,
                            color: theme.textAuxiliary,
                            fontSize: 12,
                          }}
                        >
                          {dayjs(item.suggestionDate).format("YYYY-MM-DD")} ·{" "}
                          {item.reason}
                        </div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default FarmerDashboard;
