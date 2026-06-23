package com.example.agriculturalsystem.utils;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.extern.slf4j.Slf4j;

@Slf4j
public class GeoJsonUtils {
    private static final ObjectMapper mapper = new ObjectMapper();

    public static String toGeoJsonPolygon(double[][][] coordinates) {
        ObjectNode geojson = mapper.createObjectNode();
        geojson.put("type", "Feature");
        ObjectNode geometry = geojson.putObject("geometry");
        geometry.put("type", "Polygon");
        ArrayNode coordsArray = geometry.putArray("coordinates");
        for (double[][] ring : coordinates) {
            ArrayNode ringArray = coordsArray.addArray();
            for (double[] point : ring) {
                ArrayNode pointArray = ringArray.addArray();
                pointArray.add(point[0]);
                pointArray.add(point[1]);
            }
        }
        return geojson.toString();
    }

    public static double getArea(String geoJson) {
        try {
            JsonNode node = mapper.readTree(geoJson);
            JsonNode coords = node.path("geometry").path("coordinates").get(0);
            double area = 0;
            int n = coords.size();
            for (int i = 0; i < n; i++) {
                JsonNode p1 = coords.get(i);
                JsonNode p2 = coords.get((i + 1) % n);
                double x1 = p1.get(0).asDouble();
                double y1 = p1.get(1).asDouble();
                double x2 = p2.get(0).asDouble();
                double y2 = p2.get(1).asDouble();
                area += (x1 * y2 - x2 * y1);
            }
            area = Math.abs(area) / 2.0;
            return area * 111319.9 * 111319.9 * 0.0015;
        } catch (Exception e) {
            log.error("GeoJSON解析失败", e);
            return 0;
        }
    }

    /**
     * 计算多边形（GeoJSON Polygon）的几何中心点
     * @param geoJson GeoJSON 格式的 Polygon 字符串
     * @return double[]{经度, 纬度}，解析失败时返回默认坐标 [120.0, 30.0]
     */
    public static double[] getCenter(String geoJson) {
        try {
            JsonNode node = mapper.readTree(geoJson);
            // 兼容 Feature 和直接 Geometry 两种格式
            JsonNode coordsNode = node.path("geometry").path("coordinates");
            if (coordsNode.isMissingNode()) {
                coordsNode = node.path("coordinates");
            }
            JsonNode coords = coordsNode.get(0);
            double sumLon = 0, sumLat = 0;
            int count = coords.size();
            for (int i = 0; i < count; i++) {
                JsonNode point = coords.get(i);
                if (point.isArray() && point.size() >= 2) {
                    sumLon += point.get(0).asDouble();
                    sumLat += point.get(1).asDouble();
                }
            }
            // 处理多边形首尾重复的情况
            int vertexCount = count;
            if (count > 1 && coords.get(0).equals(coords.get(count - 1))) {
                vertexCount = count - 1;
            }
            return new double[]{sumLon / vertexCount, sumLat / vertexCount};
        } catch (Exception e) {
            log.error("解析地块中心点失败，使用默认坐标", e);
            return new double[]{120.0, 30.0};
        }
    }
}