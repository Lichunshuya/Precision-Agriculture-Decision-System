import ReactECharts from "echarts-for-react";
import { NdviRecord } from "@/types";
import dayjs from "dayjs";
import { Empty } from "antd";

interface Props {
  data: NdviRecord[];
  loading?: boolean;
}

const NdviLineChart: React.FC<Props> = ({ data, loading }) => {
  const validData = Array.isArray(data) ? data : [];

  if (loading) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        加载中...
      </div>
    );
  }

  if (validData.length === 0) {
    return <Empty description="暂无 NDVI 数据" style={{ marginTop: 60 }} />;
  }

  const option = {
    backgroundColor: "transparent",
    xAxis: {
      type: "category",
      data: validData.map((d) => dayjs(d.recordDate).format("MM-DD")),
      axisLine: { lineStyle: { color: "#E5E6EB" } },
      axisLabel: { color: "#86909C", fontSize: 11 },
    },
    yAxis: {
      type: "value",
      min: 0,
      max: 1,
      axisLine: { show: false },
      axisLabel: { color: "#86909C", fontSize: 11 },
      splitLine: { lineStyle: { color: "#F0F0F0" } },
    },
    series: [
      {
        data: validData.map((d) => d.ndviValue),
        type: "line",
        smooth: true,
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(46, 125, 50, 0.3)" },
              { offset: 1, color: "rgba(46, 125, 50, 0.05)" },
            ],
          },
        },
        lineStyle: { color: "#2E7D32", width: 2 },
        itemStyle: { color: "#2E7D32" },
        symbol: "circle",
        symbolSize: 6,
      },
    ],
    tooltip: {
      trigger: "axis",
      backgroundColor: "#FFFFFF",
      borderColor: "#E5E6EB",
      borderWidth: 1,
      textStyle: { color: "#4E5969" },
      valueFormatter: (value: number) => value?.toFixed(3) ?? "-",
    },
    grid: { left: 40, right: 20, top: 20, bottom: 30, containLabel: true },
  };

  return (
    <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
  );
};

export default NdviLineChart;