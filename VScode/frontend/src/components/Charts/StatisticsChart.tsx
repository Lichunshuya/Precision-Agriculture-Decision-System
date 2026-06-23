import ReactECharts from "echarts-for-react";

interface Props {
  type: "bar" | "pie";
  data: { name: string; value: number }[];
  title: string;
}

const StatisticsChart: React.FC<Props> = ({ type, data, title }) => {
  const option = {
    backgroundColor: "transparent",
    title: {
      text: title,
      textStyle: { color: "#1D2129", fontSize: 16, fontWeight: 600 },
    },
    tooltip: {
      trigger: "item",
      backgroundColor: "#FFFFFF",
      borderColor: "#E5E6EB",
      borderWidth: 1,
      textStyle: { color: "#4E5969" },
    },
    legend: {
      orient: "horizontal",
      bottom: 0,
      textStyle: { color: "#4E5969" },
    },
    xAxis:
      type === "bar"
        ? {
            type: "category",
            data: data.map((d) => d.name),
            axisLine: { lineStyle: { color: "#E5E6EB" } },
            axisLabel: { color: "#86909C" },
          }
        : undefined,
    yAxis:
      type === "bar"
        ? {
            type: "value",
            axisLine: { show: false },
            axisLabel: { color: "#86909C" },
            splitLine: { lineStyle: { color: "#F0F0F0" } },
          }
        : undefined,
    series: [
      type === "bar"
        ? {
            type: "bar",
            data: data.map((d) => d.value),
            itemStyle: {
              color: {
                type: "linear",
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: "#4CAF50" },
                  { offset: 1, color: "#2E7D32" },
                ],
              },
              borderRadius: [4, 4, 0, 0],
            },
            barWidth: "50%",
          }
        : {
            type: "pie",
            radius: ["40%", "70%"],
            data: data.map((d, i) => ({
              name: d.name,
              value: d.value,
              itemStyle: {
                color: ["#2E7D32", "#4CAF50", "#81C784", "#A5D6A7", "#C8E6C9"][i % 5],
              },
            })),
            label: {
              color: "#4E5969",
              formatter: "{b}: {c} ({d}%)",
            },
          },
    ],
  };

  return <ReactECharts option={option} style={{ height: 300 }} />;
};

export default StatisticsChart;