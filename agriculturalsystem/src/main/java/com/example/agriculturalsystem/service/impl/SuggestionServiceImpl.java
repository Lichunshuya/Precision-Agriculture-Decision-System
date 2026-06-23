package com.example.agriculturalsystem.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.agriculturalsystem.dto.SuggestionDTO;
import com.example.agriculturalsystem.entity.*;
import com.example.agriculturalsystem.exception.BusinessException;
import com.example.agriculturalsystem.mapper.*;
import com.example.agriculturalsystem.security.SecurityUtils;
import com.example.agriculturalsystem.service.SuggestionService;
import com.example.agriculturalsystem.service.WeatherService;
import com.example.agriculturalsystem.utils.GeoJsonUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SuggestionServiceImpl extends ServiceImpl<SuggestionMapper, Suggestion> implements SuggestionService {

    private final SuggestionMapper suggestionMapper;
    private final NdviRecordMapper ndviRecordMapper;
    private final FieldMapper fieldMapper;
    private final SysConfigMapper configMapper;
    private final CropTypeMapper cropTypeMapper;
    private final SuggestionFeedbackMapper feedbackMapper;
    private final WeatherRecordMapper weatherRecordMapper;
    private final SoilRecordMapper soilRecordMapper;
    private final SecurityUtils securityUtils;
    private final WeatherService weatherService;

    @Override
    @Transactional
    public Suggestion generateForField(Long fieldId) {
        Field field = fieldMapper.selectById(fieldId);
        if (field == null) {
            throw new BusinessException("地块不存在");
        }

        // 获取最新的NDVI数据
        NdviRecord latestNdvi = ndviRecordMapper.selectOne(
                new LambdaQueryWrapper<NdviRecord>()
                        .eq(NdviRecord::getFieldId, fieldId)
                        .orderByDesc(NdviRecord::getRecordDate)
                        .last("LIMIT 1")
        );
        if (latestNdvi == null) {
            throw new BusinessException("该地块暂无NDVI数据，请先同步遥感数据");
        }

        // 获取最新的气象数据
        WeatherRecord latestWeather = weatherRecordMapper.selectOne(
                new LambdaQueryWrapper<WeatherRecord>()
                        .eq(WeatherRecord::getFieldId, fieldId)
                        .orderByDesc(WeatherRecord::getRecordDate)
                        .last("LIMIT 1")
        );

        // 获取最新的土壤数据
        SoilRecord latestSoil = soilRecordMapper.selectOne(
                new LambdaQueryWrapper<SoilRecord>()
                        .eq(SoilRecord::getFieldId, fieldId)
                        .orderByDesc(SoilRecord::getRecordDate)
                        .last("LIMIT 1")
        );

        // 获取配置阈值
        Double irrTh = getDoubleConfig("ndvi.irrigation.threshold", 0.30);
        Double fertLow = getDoubleConfig("ndvi.fertilization.threshold_low", 0.40);
        Double fertHigh = getDoubleConfig("ndvi.fertilization.threshold_high", 0.60);
        Double soilMoistureTh = getDoubleConfig("soil.moisture.threshold", 20.0);
        Double tempTh = getDoubleConfig("weather.temperature.threshold", 30.0);

        BigDecimal ndvi = latestNdvi.getNdviValue();
        Suggestion suggestion = new Suggestion();
        suggestion.setFieldId(fieldId);
        suggestion.setSuggestionDate(LocalDate.now().plusDays(1));
        suggestion.setGeneratedBy("SYSTEM");
        suggestion.setStatus(0);

        // 多源数据融合分析
        StringBuilder reason = new StringBuilder();
        reason.append("NDVI=").append(ndvi);

        // 考虑气象数据
        boolean highTemperature = false;
        boolean lowPrecipitation = false;
        if (latestWeather != null) {
            reason.append(", 温度=").append(latestWeather.getAvgTemp()).append("°C");
            reason.append(", 降水量=").append(latestWeather.getPrecipitation()).append("mm");
            if (latestWeather.getAvgTemp() != null && latestWeather.getAvgTemp().compareTo(BigDecimal.valueOf(tempTh)) > 0) {
                highTemperature = true;
            }
            if (latestWeather.getPrecipitation() != null && latestWeather.getPrecipitation().compareTo(BigDecimal.valueOf(5)) < 0) {
                lowPrecipitation = true;
            }
        }

        // 考虑土壤数据
        boolean lowSoilMoisture = false;
        if (latestSoil != null) {
            reason.append(", 土壤湿度(10cm)=").append(latestSoil.getSoilMoisture10cm()).append("%");
            if (latestSoil.getSoilMoisture10cm() != null && latestSoil.getSoilMoisture10cm().compareTo(BigDecimal.valueOf(soilMoistureTh)) < 0) {
                lowSoilMoisture = true;
            }
        }

        // 获取天气API数据
        boolean willRain = false;
        double precipTotal = 0;
        try {
            double[] center = GeoJsonUtils.getCenter(field.getBoundary());
            double lat = center[1];
            double lon = center[0];
            willRain = weatherService.hasRainForecast(lat, lon, 3);
            precipTotal = weatherService.getTotalPrecipitation(lat, lon, 3);
            reason.append(", 未来3天预报").append(willRain ? "有雨" : "无雨");
        } catch (Exception e) {
            log.error("获取天气API数据失败", e);
        }

        // 综合分析生成建议
        if (ndvi.compareTo(BigDecimal.valueOf(irrTh)) < 0 || lowSoilMoisture || (highTemperature && lowPrecipitation)) {
            if (willRain) {
                suggestion.setSuggestionType(0);
                suggestion.setContent(String.format("未来3天有降雨（约%.1fmm），建议暂缓灌溉", precipTotal));
                suggestion.setReason(reason.toString() + "，预报有雨");
            } else {
                suggestion.setSuggestionType(1);
                suggestion.setContent("NDVI偏低且未来无雨，建议立即灌溉");
                
                // 根据土壤湿度和气象条件调整灌溉量
                BigDecimal quantity = new BigDecimal("20");
                if (lowSoilMoisture) {
                    quantity = quantity.add(new BigDecimal("10"));
                }
                if (highTemperature && lowPrecipitation) {
                    quantity = quantity.add(new BigDecimal("5"));
                }
                
                suggestion.setQuantity(quantity);
                suggestion.setUnit("m³/亩");
                suggestion.setReason(reason.toString() + "，无降雨预报");
            }
        } else if (ndvi.compareTo(BigDecimal.valueOf(fertHigh)) > 0) {
            if (willRain) {
                suggestion.setContent("NDVI已达峰值，且未来有雨，建议尽快安排收割");
            } else {
                suggestion.setContent("作物长势旺盛，已进入成熟期，请安排收割");
            }
            suggestion.setSuggestionType(4);
            suggestion.setReason(reason.toString());
        } else {
            suggestion.setSuggestionType(2);
            suggestion.setContent("长势正常，建议追肥");
            suggestion.setQuantity(new BigDecimal("10"));
            suggestion.setUnit("kg/亩");
            suggestion.setReason(reason.toString());
        }

        suggestionMapper.insert(suggestion);
        log.info("为地块 {} 生成建议成功，建议ID: {}", fieldId, suggestion.getId());
        return suggestion;
    }

    @Override
    public Page<SuggestionDTO> getUserSuggestions(Integer page, Integer size, Integer status) {
        Long userId = securityUtils.getCurrentUserId();
        boolean isAdmin = securityUtils.isAdmin();

        LambdaQueryWrapper<Suggestion> wrapper = new LambdaQueryWrapper<Suggestion>()
                .eq(status != null, Suggestion::getStatus, status)
                .orderByDesc(Suggestion::getSuggestionDate);

        if (!isAdmin) {
            if (userId == null) {
                throw new BusinessException("无法获取当前用户信息");
            }
            List<Field> fields = fieldMapper.selectList(
                    new LambdaQueryWrapper<Field>().eq(Field::getUserId, userId));
            List<Long> fieldIds = fields.stream().map(Field::getId).collect(Collectors.toList());
            if (fieldIds.isEmpty()) {
                return new Page<>(page, size, 0);
            }
            wrapper.in(Suggestion::getFieldId, fieldIds);
        }

        Page<Suggestion> suggestionPage = suggestionMapper.selectPage(new Page<>(page, size), wrapper);

        List<SuggestionDTO> dtoList = suggestionPage.getRecords().stream().map(s -> {
            SuggestionDTO dto = new SuggestionDTO();
            BeanUtils.copyProperties(s, dto);
            Field field = fieldMapper.selectById(s.getFieldId());
            if (field != null) {
                dto.setFieldName(field.getFieldName());
            }
            return dto;
        }).collect(Collectors.toList());

        Page<SuggestionDTO> resultPage = new Page<>(page, size, suggestionPage.getTotal());
        resultPage.setRecords(dtoList);
        return resultPage;
    }

    @Override
    @Transactional
    public void executeSuggestion(Long suggestionId) {
        Long userId = securityUtils.getCurrentUserId();
        if (userId == null) {
            throw new BusinessException("无法获取当前用户信息");
        }
        Suggestion suggestion = suggestionMapper.selectById(suggestionId);
        if (suggestion == null) {
            throw new BusinessException("建议不存在");
        }
        suggestion.setStatus(2);
        suggestionMapper.updateById(suggestion);

        SuggestionFeedback feedback = new SuggestionFeedback();
        feedback.setSuggestionId(suggestionId);
        feedback.setUserId(userId);
        feedback.setExecutionDate(LocalDate.now());
        feedback.setExecutedQuantity(suggestion.getQuantity());
        feedbackMapper.insert(feedback);
        log.info("用户 {} 执行了建议 {}", userId, suggestionId);
    }

    private Double getDoubleConfig(String key, Double def) {
        SysConfig cfg = configMapper.selectOne(new LambdaQueryWrapper<SysConfig>().eq(SysConfig::getConfigKey, key));
        return cfg != null ? Double.parseDouble(cfg.getConfigValue()) : def;
    }
}