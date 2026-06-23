import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Field } from "@/types";
import NdviHeatLayer from "./NdviHeatLayer";

interface Props {
  fields: Field[];
  selectedFieldId?: number | null;
  ndviPoints?: [number, number, number][];
}

const FarmMap: React.FC<Props> = ({ fields, selectedFieldId, ndviPoints }) => {
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<L.GeoJSON[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerReady, setContainerReady] = useState(false);

  const parseBoundary = (boundary: any): any => {
    if (!boundary) {
      console.warn("边界数据为空");
      return null;
    }

    if (typeof boundary === "object") {
      console.log("边界数据为对象:", boundary);
      return boundary;
    }

    if (typeof boundary === "string") {
      try {
        const parsed = JSON.parse(boundary);
        console.log("边界数据解析成功:", parsed);
        return parsed;
      } catch (e) {
        console.error("边界 JSON 解析失败", e, "原始数据:", boundary);
        return null;
      }
    }

    console.warn("边界数据类型不支持:", typeof boundary);
    return null;
  };

  useEffect(() => {
    if (containerRef.current) {
      setContainerReady(true);
    }
  }, []);

  useEffect(() => {
    if (!containerReady || !containerRef.current) return;

    const initMap = () => {
      if (mapRef.current) {
        mapRef.current.remove();
      }

      const map = L.map(containerRef.current!, {
        center: [31.0, 121.0],
        zoom: 10,
        zoomControl: true,
        attributionControl: true,
      });

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png",
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, &copy; <a href="https://carto.com/attributions">CARTO</a>',
          maxZoom: 18,
        },
      ).addTo(map);

      mapRef.current = map;

      // 强制刷新地图尺寸
      setTimeout(() => {
        map.invalidateSize();
      }, 100);
    };

    initMap();

    const handleResize = () => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    };

    // 监听窗口大小变化
    window.addEventListener("resize", handleResize);

    // 监听容器大小变化
    const observer = new ResizeObserver(handleResize);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      if (containerRef.current) {
        observer.unobserve(containerRef.current);
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [containerReady]);

  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current;
    layersRef.current.forEach((layer) => map.removeLayer(layer));
    layersRef.current = [];

    fields.forEach((field) => {
      const geoJson = parseBoundary(field.boundary);
      if (!geoJson) {
        console.warn(`地块 ${field.id} 边界数据无效`);
        return;
      }

      try {
        const isSelected = field.id === selectedFieldId;
        const layer = L.geoJSON(geoJson, {
          style: {
            color: isSelected ? "#2E7D32" : "#4CAF50",
            weight: isSelected ? 3 : 2,
            fillOpacity: isSelected ? 0.4 : 0.25,
            fillColor: "#2E7D32",
          },
        }).addTo(map);

        layer.bindPopup(`
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <b style="color: #1D2129; font-size: 14px;">${field.fieldName}</b><br/>
            <span style="color: #4E5969; font-size: 12px;">编码: ${field.fieldCode}</span><br/>
            <span style="color: #4E5969; font-size: 12px;">面积: ${field.area || "-"} 亩</span>
          </div>
        `);
        layersRef.current.push(layer);
      } catch (e) {
        console.error(`地块 ${field.id} 渲染失败`, e);
      }
    });

    if (selectedFieldId) {
      const selectedField = fields.find((f) => f.id === selectedFieldId);
      if (selectedField) {
        const geoJson = parseBoundary(selectedField.boundary);
        if (geoJson) {
          try {
            const bounds = L.geoJSON(geoJson).getBounds();
            if (bounds.isValid()) {
              map.fitBounds(bounds);
            }
          } catch (e) {
            console.warn("无法缩放到选中地块", e);
          }
        }
      }
    }

    map.invalidateSize();
  }, [fields, selectedFieldId]);

  return (
    <>
      <div
        ref={containerRef}
        style={{
          width: "100%",
          height: "100%",
          minHeight: "400px",
          background: "#F8F9FA",
        }}
      />
      <NdviHeatLayer map={mapRef.current} points={ndviPoints || []} />
    </>
  );
};

export default FarmMap;
