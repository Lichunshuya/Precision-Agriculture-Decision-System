import ReactECharts from "echarts-for-react";
import { NdviRecord } from "@/types";
import dayjs from "dayjs";

interface Props {
  data: Record<string, NdviRecord[]>;
}

const FieldCompareChart: React.FC<Props> = ({ data }) => {
  const fieldNames = Object.keys(data);
  const allDates = [
    ...new Set(
      fieldNames.flatMap((name) => data[name].map((r) => r.recordDate)),
    ),
  ].sort();

  const colors = ["#2E7D32", "#4CAF50", "#4E96FF", "#81C784", "#A5D6A7"];

  const series = fieldNames.map((name, index) => ({
    name,
    type: "line",
    data: allDates.map((date) => {
      const record = data[name].find((r) => r.recordDate === date);
      return record?.ndviValue ?? null;
    }),
    lineStyle: { color: colors[index % colors.length], width: 2 },
    itemStyle: { color: colors[index % colors.length] },
    areaStyle: {
      color: {
        type: "linear",
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: colors[index % colors.length] + "40" },
          { offset: 1, color: colors[index % colors.length] + "05" },
        ],
      },
    },
    smooth: true,
    symbol: "circle",
    symbolSize: 4,
  }));

  const option = {
    backgroundColor: "transparent",
    title: {
      text: "多地块 NDVI 对比",
      textStyle: { color: "#1D2129", fontSize: 16, fontWeight: 600 },
    },
    tooltip: {
      trigger: "axis",
      backgroundColor: "#FFFFFF",
      borderColor: "#E5E6EB",
      borderWidth: 1,
      textStyle: { color: "#4E5969" },
    },
    legend: {
      data: fieldNames,
      bottom: 0,
      textStyle: { color: "#4E5969" },
    },
    xAxis: {
      type: "category",
      data: allDates.map((d) => dayjs(d).format("MM-DD")),
      axisLine: { lineStyle: { color: "#E5E6EB" } },
      axisLabel: { color: "#86909C" },
    },
    yAxis: {
      type: "value",
      min: 0,
      max: 1,
      axisLine: { show: false },
      axisLabel: { color: "#86909C" },
      splitLine: { lineStyle: { color: "#F0F0F0" } },
    },
    series,
    grid: { left: 40, right: 20, top: 50, bottom: 60 },
  };

  return <ReactECharts option={option} style={{ height: 400 }} />;
};

export default FieldCompareChart;