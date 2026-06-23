package com.example.agriculturalsystem.controller;

import com.example.agriculturalsystem.service.WeatherService;
import com.example.agriculturalsystem.utils.Result;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Api(tags = "气象数据")
@RestController
@RequestMapping("/api/weather")
@RequiredArgsConstructor
public class WeatherController {

    private final WeatherService weatherService;

    @GetMapping("/forecast")
    @ApiOperation("获取指定坐标未来N天天气预报")
    public Result<Map<String, Object>> getForecast(@RequestParam double lat,
                                                   @RequestParam double lon,
                                                   @RequestParam(defaultValue = "7") int days) {
        try {
            // 调用 Open-Meteo 获取完整预报数据
            String url = String.format(
                "https://api.open-meteo.com/v1/forecast?latitude=%f&longitude=%f&daily=temperature_2m_max,temperature_2m_mean,precipitation_sum,sunshine_duration&timezone=Asia/Shanghai&forecast_days=%d",
                lat, lon, days);

            RestTemplate restTemplate = new RestTemplate();
            String json = restTemplate.getForObject(url, String.class);

            // 解析为 Map 返回
            Map<String, Object> data = new HashMap<>();
            data.put("raw", json);  // 原始数据，前端可自行解析
            // 同时提供解析后的简化数据（可选）
            data.put("hasRain", weatherService.hasRainForecast(lat, lon, days));
            data.put("totalPrecipitation", weatherService.getTotalPrecipitation(lat, lon, days));

            return Result.success(data);
        } catch (Exception e) {
            return Result.error("获取天气数据失败: " + e.getMessage());
        }
    }
}