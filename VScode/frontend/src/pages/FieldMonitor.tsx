import { useState, useEffect } from "react";
import {
  Card,
  Select,
  Row,
  Col,
  Typography,
  Space,
  Tag,
  Spin,
  Empty,
  Button,
  Divider,
} from "antd";
import ReactECharts from "echarts-for-react";
import FarmMap from "@/components/Map/FarmMap";
import NdviLineChart from "@/components/Charts/NdviLineChart";
import { useFields } from "@/hooks/useFields";
import { ndviApi } from "@/api/ndvi";
import { fieldApi } from "@/api/field";
import { weatherApi } from "@/api/weather";
import { NdviRecord, WeatherRecord, SoilRecord } from "@/types";
import dayjs from "dayjs";
import { theme } from "@/theme";

// 作物类型映射
const cropTypeMap: Record<number, string> = {
  1: "小麦",
  2: "玉米",
  3: "水稻",
  4: "大豆",
};

const { Title, Text } = Typography;

const FieldMonitor: React.FC = () => {
  const {
    fields,
    loading: fieldsLoading,
    error: fieldsError,
    refresh,
  } = useFields();
  const [selectedFieldId, setSelectedFieldId] = useState<number | null>(null);
  const [ndviData, setNdviData] = useState<NdviRecord[]>([]);
  const [weatherData, setWeatherData] = useState<WeatherRecord[]>([]);
  const [soilData, setSoilData] = useState<SoilRecord[]>([]);
  const [chartLoading, setChartLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [soilLoading, setSoilLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const selectedField = fields.find((f) => f.id === selectedFieldId);

  useEffect(() => {
    if (fields.length > 0 && !selectedFieldId) {
      setSelectedFieldId(fields[0].id);
    }
  }, [fields, selectedFieldId]);

  useEffect(() => {
    if (!selectedFieldId) return;
    const fetchData = async () => {
      setChartLoading(true);
      try {
        const end = dayjs().format("YYYY-MM-DD");
        const start = dayjs().subtract(30, "day").format("YYYY-MM-DD");
        const res = await ndviApi.getSeries(selectedFieldId, start, end);
        setNdviData(res.data.data);
      } catch (error) {
        console.error("获取 NDVI 数据失败", error);
        setNdviData([]);
      } finally {
        setChartLoading(false);
      }
    };
    fetchData();
  }, [selectedFieldId]);

  useEffect(() => {
    if (!selectedField) return;
    const fetchWeatherData = async () => {
      setWeatherLoading(true);
      try {
        console.log("开始获取实时气象数据，地块:", selectedField.fieldName);
        const center = getCenterFromBoundary(selectedField.boundary);
        console.log("地块中心坐标:", center);
        const res = await weatherApi.getForecast(center.lat, center.lon, 7);
        console.log("获取气象数据成功:", res);
        const rawData = JSON.parse(res.data.data.raw);
        const forecastData = transformForecastToChartData(rawData);
        console.log("转换后的气象数据:", forecastData);
        setWeatherData(forecastData);
      } catch (error) {
        console.error("获取气象数据失败", error);
        setWeatherData([]);
      } finally {
        setWeatherLoading(false);
      }
    };
    fetchWeatherData();
  }, [selectedField]);

  useEffect(() => {
    if (!selectedFieldId) return;
    const fetchSoilData = async () => {
      setSoilLoading(true);
      try {
        console.log("开始获取土壤数据，地块ID:", selectedFieldId);
        const res = await fieldApi.getSoilRecords(selectedFieldId, {
          page: 1,
          size: 10,
        });
        console.log("获取土壤数据成功:", res);
        setSoilData(res.data.data.records);
      } catch (error) {
        console.error("获取土壤数据失败", error);
        setSoilData([]);
      } finally {
        setSoilLoading(false);
      }
    };
    fetchSoilData();
  }, [selectedFieldId]);

  const getNdviStatus = (value: number) => {
    if (value >= 0.6) return { text: "优良", color: "green" };
    if (value >= 0.3) return { text: "中等", color: "orange" };
    return { text: "较差", color: "red" };
  };

  // 从boundary提取中心坐标
  const getCenterFromBoundary = (
    boundary: string,
  ): { lat: number; lon: number } => {
    try {
      const geoJson = JSON.parse(boundary);
      const coords = geoJson.coordinates[0];
      let sumLon = 0,
        sumLat = 0;
      const count = coords.length - 1; // 首尾重复
      for (let i = 0; i < count; i++) {
        sumLon += coords[i][0];
        sumLat += coords[i][1];
      }
      return { lat: sumLat / count, lon: sumLon / count };
    } catch (e) {
      return { lat: 31.0, lon: 121.0 }; // 默认坐标
    }
  };

  // 将Open-Meteo数据转换为图表所需格式
  const transformForecastToChartData = (raw: any): any[] => {
    const daily = raw.daily;
    if (!daily) return [];
    return daily.time.map((date: string, index: number) => ({
      recordDate: date,
      avgTemp:
        daily.temperature_2m_mean?.[index] ||
        daily.temperature_2m_max?.[index] ||
        0,
      precipitation: daily.precipitation_sum?.[index] || 0,
      sunshineHours: (daily.sunshine_duration?.[index] || 0) / 3600, // 将秒转换为小时
    }));
  };

  const latestNdvi =
    ndviData.length > 0 ? ndviData[ndviData.length - 1].ndviValue : null;
  const ndviStatus = latestNdvi !== null ? getNdviStatus(latestNdvi) : null;

  return (
    <div>
      <Row gutter={[12, 12]} style={{ marginBottom: isMobile ? 12 : 24 }}>
        <Col xs={24} lg={15}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{ padding: isMobile ? 12 : 16 }}
          >
            <Space
              style={{
                width: "100%",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <Select
                style={{ width: isMobile ? "100%" : 200 }}
                value={selectedFieldId}
                onChange={setSelectedFieldId}
                options={fields.map((f) => ({
                  label: f.fieldName,
                  value: f.id,
                }))}
                loading={fieldsLoading}
                placeholder="请选择地块"
                disabled={fields.length === 0 && !fieldsLoading}
              />
              {fieldsError && (
                <Button size="small" onClick={refresh}>
                  刷新
                </Button>
              )}
            </Space>
            {fieldsError && (
              <div style={{ marginTop: 8, color: "#ff4d4f", fontSize: 12 }}>
                {fieldsError}
              </div>
            )}
            <div
              style={{
                height: isMobile ? 300 : isTablet ? 350 : 480,
                position: "relative",
              }}
            >
              <FarmMap fields={fields} selectedFieldId={selectedFieldId} />
            </div>
          </Card>
          <Row gutter={[12, 12]} style={{ marginBottom: isMobile ? 12 : 24 }}>
            <Col xs={24} lg={24}>
              <Card
                className="agricultural-card"
                hoverable
                bodyStyle={{ padding: isMobile ? 12 : 16 }}
              >
                <Title
                  level={5}
                  style={{
                    color: theme.textPrimary,
                    marginBottom: isMobile ? 12 : 16,
                    fontSize: isMobile ? 14 : 16,
                  }}
                >
                  生长建议
                </Title>
                {latestNdvi !== null ? (
                  <div
                    style={{
                      padding: isMobile ? 12 : 16,
                      background:
                        latestNdvi >= 0.6
                          ? "rgba(46, 125, 50, 0.08)"
                          : latestNdvi >= 0.3
                            ? "rgba(255, 152, 0, 0.08)"
                            : "rgba(244, 67, 54, 0.08)",
                      borderRadius: 12,
                      borderLeft: `4px solid ${
                        latestNdvi >= 0.6
                          ? theme.primaryColor
                          : latestNdvi >= 0.3
                            ? "#F57C00"
                            : "#D32F2F"
                      }`,
                    }}
                  >
                    <Text
                      style={{
                        color: theme.textSecondary,
                        fontSize: isMobile ? 12 : 14,
                        lineHeight: 1.8,
                      }}
                    >
                      {latestNdvi >= 0.6
                        ? "作物生长状况良好，建议继续保持当前管理策略。"
                        : latestNdvi >= 0.3
                          ? "作物生长状况一般，建议加强水肥管理。"
                          : "作物生长状况较差，建议尽快采取措施改善。"}
                    </Text>
                  </div>
                ) : (
                  <Empty
                    description="暂无建议数据"
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                )}
              </Card>
            </Col>
          </Row>
        </Col>

        <Col xs={24} lg={9}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{ padding: isMobile ? 12 : 16 }}
          >
            <Title
              level={5}
              style={{
                margin: 0,
                color: theme.textPrimary,
                fontSize: isMobile ? 14 : 16,
                marginBottom: isMobile ? 12 : 16,
              }}
            >
              地块信息
            </Title>

            {selectedField ? (
              <div>
                <div className="field-info-item">
                  <Text
                    style={{
                      color: theme.textAuxiliary,
                      fontSize: isMobile ? 12 : 14,
                    }}
                  >
                    地块名称
                  </Text>
                  <Text
                    strong
                    style={{
                      color: theme.textPrimary,
                      fontSize: isMobile ? 14 : 16,
                    }}
                  >
                    {selectedField.fieldName}
                  </Text>
                </div>

                <div className="field-info-item">
                  <Text
                    style={{
                      color: theme.textAuxiliary,
                      fontSize: isMobile ? 12 : 14,
                    }}
                  >
                    地块编码
                  </Text>
                  <Text
                    style={{
                      color: theme.textSecondary,
                      fontSize: isMobile ? 12 : 14,
                    }}
                  >
                    {selectedField.fieldCode}
                  </Text>
                </div>

                <div className="field-info-item">
                  <Text
                    style={{
                      color: theme.textAuxiliary,
                      fontSize: isMobile ? 12 : 14,
                    }}
                  >
                    地块面积
                  </Text>
                  <Text
                    style={{
                      color: theme.textSecondary,
                      fontSize: isMobile ? 12 : 14,
                    }}
                  >
                    {selectedField.area || "-"} 亩
                  </Text>
                </div>

                <div className="field-info-item">
                  <Text
                    style={{
                      color: theme.textAuxiliary,
                      fontSize: isMobile ? 12 : 14,
                    }}
                  >
                    作物类型
                  </Text>
                  <Tag color="green" style={{ fontSize: isMobile ? 12 : 14 }}>
                    {selectedField.cropName ||
                      (selectedField.cropTypeId
                        ? cropTypeMap[selectedField.cropTypeId]
                        : "未设置")}
                  </Tag>
                </div>

                <div
                  style={{
                    marginTop: isMobile ? 16 : 24,
                    padding: isMobile ? 16 : 20,
                    background: "#F8F9FA",
                    borderRadius: 12,
                    textAlign: "center",
                  }}
                >
                  <Text
                    style={{
                      color: theme.textAuxiliary,
                      fontSize: isMobile ? 12 : 14,
                    }}
                  >
                    当前 NDVI 值
                  </Text>
                  <div style={{ marginTop: 8 }}>
                    {chartLoading ? (
                      <Spin size="large" />
                    ) : latestNdvi !== null ? (
                      <>
                        <span
                          style={{
                            fontSize: isMobile ? 28 : isTablet ? 36 : 48,
                            fontWeight: 700,
                            color: theme.primaryColor,
                          }}
                        >
                          {latestNdvi.toFixed(3)}
                        </span>
                        <Tag
                          color={ndviStatus?.color}
                          style={{
                            marginLeft: 8,
                            fontSize: isMobile ? 12 : 14,
                          }}
                        >
                          {ndviStatus?.text}
                        </Tag>
                      </>
                    ) : (
                      <Text style={{ color: theme.textAuxiliary }}>
                        暂无数据
                      </Text>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <Empty
                description="请选择地块查看详细信息"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}

            <div style={{ marginTop: isMobile ? 16 : 24 }}>
              <Title
                level={5}
                style={{
                  margin: 0,
                  color: theme.textPrimary,
                  fontSize: isMobile ? 14 : 16,
                  marginBottom: isMobile ? 8 : 12,
                }}
              >
                NDVI 趋势分析
              </Title>
              <div style={{ height: isMobile ? 140 : isTablet ? 160 : 200 }}>
                <NdviLineChart data={ndviData} loading={chartLoading} />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[12, 12]}>
        <Col xs={24} lg={12}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{ padding: isMobile ? 12 : 16 }}
          >
            <Title
              level={5}
              style={{
                color: theme.textPrimary,
                marginBottom: isMobile ? 12 : 16,
                fontSize: isMobile ? 14 : 16,
              }}
            >
              气象数据
            </Title>
            {weatherLoading ? (
              <Spin size="small" />
            ) : weatherData.length > 0 ? (
              <div style={{ height: isMobile ? 200 : 300 }}>
                <ReactECharts
                  option={{
                    backgroundColor: "transparent",
                    xAxis: {
                      type: "category",
                      data: weatherData
                        .sort(
                          (a, b) =>
                            new Date(a.recordDate).getTime() -
                            new Date(b.recordDate).getTime(),
                        )
                        .map((d) => dayjs(d.recordDate).format("MM-DD")),
                      axisLine: { lineStyle: { color: "#E5E6EB" } },
                      axisLabel: {
                        color: "#86909C",
                        fontSize: isMobile ? 10 : 11,
                        rotate: isMobile ? 45 : 0,
                      },
                    },
                    yAxis: [
                      {
                        type: "value",
                        name: "温度/日照",
                        axisLine: { show: false },
                        axisLabel: {
                          color: "#86909C",
                          fontSize: isMobile ? 10 : 11,
                        },
                        splitLine: { lineStyle: { color: "#F0F0F0" } },
                      },
                      {
                        type: "value",
                        name: "降水量",
                        position: "right",
                        axisLine: { show: false },
                        axisLabel: {
                          color: "#86909C",
                          fontSize: isMobile ? 10 : 11,
                        },
                        splitLine: { show: false },
                      },
                    ],
                    series: [
                      {
                        data: weatherData
                          .sort(
                            (a, b) =>
                              new Date(a.recordDate).getTime() -
                              new Date(b.recordDate).getTime(),
                          )
                          .map((d) => d.avgTemp),
                        type: "line",
                        smooth: true,
                        name: "平均温度(°C)",
                        lineStyle: { color: "#FF7875", width: 2 },
                        itemStyle: { color: "#FF7875" },
                        symbol: "circle",
                        symbolSize: isMobile ? 4 : 6,
                      },
                      {
                        data: weatherData
                          .sort(
                            (a, b) =>
                              new Date(a.recordDate).getTime() -
                              new Date(b.recordDate).getTime(),
                          )
                          .map((d) => d.sunshineHours),
                        type: "line",
                        smooth: true,
                        name: "日照时数(h)",
                        lineStyle: { color: "#FAAD14", width: 2 },
                        itemStyle: { color: "#FAAD14" },
                        symbol: "circle",
                        symbolSize: isMobile ? 4 : 6,
                      },
                      {
                        data: weatherData
                          .sort(
                            (a, b) =>
                              new Date(a.recordDate).getTime() -
                              new Date(b.recordDate).getTime(),
                          )
                          .map((d) => d.precipitation),
                        type: "line",
                        smooth: true,
                        name: "降水量(mm)",
                        yAxisIndex: 1,
                        lineStyle: { color: "#1890FF", width: 2 },
                        itemStyle: { color: "#1890FF" },
                        symbol: "circle",
                        symbolSize: isMobile ? 4 : 6,
                      },
                    ],
                    tooltip: {
                      trigger: "axis",
                      backgroundColor: "#FFFFFF",
                      borderColor: "#E5E6EB",
                      borderWidth: 1,
                      textStyle: { color: "#4E5969" },
                    },
                    legend: {
                      data: ["平均温度(°C)", "日照时数(h)", "降水量(mm)"],
                      textStyle: {
                        color: "#86909C",
                        fontSize: isMobile ? 10 : 11,
                      },
                      orient: isMobile ? "vertical" : "horizontal",
                      right: isMobile ? 10 : "auto",
                      top: isMobile ? 10 : "auto",
                    },
                    grid: {
                      left: 40,
                      right: isMobile ? 80 : 60,
                      top: isMobile ? 50 : 30,
                      bottom: isMobile ? 50 : 30,
                      containLabel: true,
                    },
                  }}
                  style={{ height: "100%", width: "100%" }}
                />
              </div>
            ) : (
              <Empty
                description="暂无气象数据"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            className="agricultural-card"
            hoverable
            bodyStyle={{ padding: isMobile ? 12 : 16 }}
          >
            <Title
              level={5}
              style={{
                color: theme.textPrimary,
                marginBottom: isMobile ? 12 : 16,
                fontSize: isMobile ? 14 : 16,
              }}
            >
              土壤数据
            </Title>
            {soilLoading ? (
              <Spin size="small" />
            ) : soilData.length > 0 ? (
              <div style={{ height: isMobile ? 200 : 300 }}>
                <ReactECharts
                  option={{
                    backgroundColor: "transparent",
                    xAxis: {
                      type: "category",
                      data: soilData
                        .sort(
                          (a, b) =>
                            new Date(a.recordDate).getTime() -
                            new Date(b.recordDate).getTime(),
                        )
                        .map((d) => dayjs(d.recordDate).format("MM-DD")),
                      axisLine: { lineStyle: { color: "#E5E6EB" } },
                      axisLabel: {
                        color: "#86909C",
                        fontSize: isMobile ? 10 : 11,
                        rotate: isMobile ? 45 : 0,
                      },
                    },
                    yAxis: {
                      type: "value",
                      name: "湿度(%)",
                      axisLine: { show: false },
                      axisLabel: {
                        color: "#86909C",
                        fontSize: isMobile ? 10 : 11,
                      },
                      splitLine: { lineStyle: { color: "#F0F0F0" } },
                    },
                    series: [
                      {
                        data: soilData
                          .sort(
                            (a, b) =>
                              new Date(a.recordDate).getTime() -
                              new Date(b.recordDate).getTime(),
                          )
                          .map((d) => d.soilMoisture10cm),
                        type: "line",
                        smooth: true,
                        name: "土壤湿度(10cm)",
                        lineStyle: { color: "#52C41A", width: 2 },
                        itemStyle: { color: "#52C41A" },
                        symbol: "circle",
                        symbolSize: isMobile ? 4 : 6,
                      },
                      {
                        data: soilData
                          .sort(
                            (a, b) =>
                              new Date(a.recordDate).getTime() -
                              new Date(b.recordDate).getTime(),
                          )
                          .map((d) => d.soilMoisture30cm),
                        type: "line",
                        smooth: true,
                        name: "土壤湿度(30cm)",
                        lineStyle: { color: "#722ED1", width: 2 },
                        itemStyle: { color: "#722ED1" },
                        symbol: "circle",
                        symbolSize: isMobile ? 4 : 6,
                      },
                    ],
                    tooltip: {
                      trigger: "axis",
                      backgroundColor: "#FFFFFF",
                      borderColor: "#E5E6EB",
                      borderWidth: 1,
                      textStyle: { color: "#4E5969" },
                      valueFormatter: (value: number) => `${value} %`,
                    },
                    legend: {
                      data: ["土壤湿度(10cm)", "土壤湿度(30cm)"],
                      textStyle: {
                        color: "#86909C",
                        fontSize: isMobile ? 10 : 11,
                      },
                      orient: isMobile ? "vertical" : "horizontal",
                      right: isMobile ? 10 : "auto",
                      top: isMobile ? 10 : "auto",
                    },
                    grid: {
                      left: 40,
                      right: isMobile ? 80 : 20,
                      top: isMobile ? 50 : 30,
                      bottom: isMobile ? 50 : 30,
                      containLabel: true,
                    },
                  }}
                  style={{ height: "100%", width: "100%" }}
                />
              </div>
            ) : (
              <Empty
                description="暂无土壤数据"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </Card>
        </Col>
      </Row>

      <style>{`
        .field-info-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0;
          border-bottom: 1px solid ${theme.borderColor};
        }
        .field-info-item:last-child {
          border-bottom: none;
        }
      `}</style>
    </div>
  );
};

export default FieldMonitor;
