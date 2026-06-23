package com.example.agriculturalsystem.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
public class WeatherService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public WeatherService() {
        this.objectMapper = new ObjectMapper();

        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10000);
        factory.setReadTimeout(15000);
        this.restTemplate = new RestTemplate(factory);
    }

    public boolean hasRainForecast(double lat, double lon, int days) {
        String url = String.format(
            "https://api.open-meteo.com/v1/forecast?latitude=%f&longitude=%f&daily=precipitation_sum&timezone=Asia/Shanghai&forecast_days=%d",
            lat, lon, days);
        try {
            String json = restTemplate.getForObject(url, String.class);
            JsonNode root = objectMapper.readTree(json);
            JsonNode precip = root.path("daily").path("precipitation_sum");
            if (precip.isArray()) {
                for (JsonNode p : precip) {
                    if (p.asDouble() > 1.0) {
                        return true;
                    }
                }
            }
        } catch (Exception e) {
            log.error("天气API调用失败", e);
        }
        return false;
    }

    public double getTotalPrecipitation(double lat, double lon, int days) {
        String url = String.format(
            "https://api.open-meteo.com/v1/forecast?latitude=%f&longitude=%f&daily=precipitation_sum&timezone=Asia/Shanghai&forecast_days=%d",
            lat, lon, days);
        log.info("调用天气API获取降水量: {}", url);
        try {
            String json = restTemplate.getForObject(url, String.class);
            log.info("天气API返回数据: {}", json);
            JsonNode root = objectMapper.readTree(json);
            JsonNode precip = root.path("daily").path("precipitation_sum");
            double total = 0;
            if (precip.isArray()) {
                for (JsonNode p : precip) {
                    double val = p.asDouble();
                    log.info("降水数据点: {}", val);
                    total += val;
                }
            }
            log.info("总降水量: {}", total);
            return total;
        } catch (Exception e) {
            log.error("天气API调用预测降雨量失败", e);
        }
        return 0;
    }

    public double getTotalPrecipitationForMultipleLocations(List<double[]> coordinates, int days) {
        if (coordinates == null || coordinates.isEmpty()) {
            log.warn("坐标列表为空，使用默认坐标");
            return getTotalPrecipitation(31.2304, 121.4737, days);
        }

        List<Double> precipitationList = new ArrayList<>();
        int successCount = 0;

        for (double[] coord : coordinates) {
            if (coord.length >= 2) {
                double lat = coord[0];
                double lon = coord[1];
                try {
                    double precip = getTotalPrecipitation(lat, lon, days);
                    precipitationList.add(precip);
                    successCount++;
                    log.info("坐标({}, {}) 的预测降雨量: {} mm", lat, lon, precip);
                } catch (Exception e) {
                    log.error("获取坐标({}, {}) 的降雨量失败", lat, lon, e);
                }
            }
        }

        if (precipitationList.isEmpty()) {
            log.warn("所有坐标的降雨量获取都失败，返回0");
            return 0;
        }

        double average = precipitationList.stream().mapToDouble(Double::doubleValue).average().orElse(0);
        log.info("成功获取 {} 个坐标的降雨量，平均值: {} mm", successCount, average);
        return average;
    }
}