package com.example.agriculturalsystem.utils;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.agriculturalsystem.entity.*;
import com.example.agriculturalsystem.mapper.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
public class DataInitializer {

    private final WeatherRecordMapper weatherRecordMapper;
    private final SoilRecordMapper soilRecordMapper;
    private final SuggestionMapper suggestionMapper;
    private final FieldMapper fieldMapper;
    private final NdviRecordMapper ndviRecordMapper;

    @Autowired
    public DataInitializer(WeatherRecordMapper weatherRecordMapper, 
                          SoilRecordMapper soilRecordMapper,
                          SuggestionMapper suggestionMapper,
                          FieldMapper fieldMapper,
                          NdviRecordMapper ndviRecordMapper) {
        this.weatherRecordMapper = weatherRecordMapper;
        this.soilRecordMapper = soilRecordMapper;
        this.suggestionMapper = suggestionMapper;
        this.fieldMapper = fieldMapper;
        this.ndviRecordMapper = ndviRecordMapper;
    }

    public void initTestData() {
        Long weatherCount = weatherRecordMapper.selectCount(null);
        Long soilCount = soilRecordMapper.selectCount(null);
        Long suggestionCount = suggestionMapper.selectCount(null);
        Long fieldCount = fieldMapper.selectCount(null);
        Long ndviCount = ndviRecordMapper.selectCount(null);
        
        if (weatherCount > 0 && soilCount > 0 && suggestionCount > 0) {
            System.out.println("测试数据已存在，跳过初始化！");
            return;
        }

        List<Long> fieldIds = new ArrayList<>();
        if (fieldCount > 0) {
            List<Field> fields = fieldMapper.selectList(null);
            fieldIds = fields.stream().map(Field::getId).collect(ArrayList::new, ArrayList::add, ArrayList::addAll);
        } else {
            fieldIds.add(1L);
        }

        for (Long fieldId : fieldIds) {
            initWeatherData(fieldId);
            initSoilData(fieldId);
            initNdviData(fieldId);
        }

        initSuggestionData(fieldIds);

        System.out.println("测试数据初始化完成！");
    }

    private void initWeatherData(Long fieldId) {
        for (int i = 0; i < 10; i++) {
            LocalDate date = LocalDate.now().minusDays(i);
            
            Long existingWeather = weatherRecordMapper.selectCount(
                new LambdaQueryWrapper<WeatherRecord>()
                    .eq(WeatherRecord::getFieldId, fieldId)
                    .eq(WeatherRecord::getRecordDate, date)
            );
            
            if (existingWeather == 0) {
                WeatherRecord record = new WeatherRecord();
                record.setFieldId(fieldId);
                record.setRecordDate(date);
                record.setAvgTemp(new BigDecimal("25.5").subtract(new BigDecimal(i * 0.5)));
                record.setMaxTemp(new BigDecimal("30.0").subtract(new BigDecimal(i * 0.3)));
                record.setMinTemp(new BigDecimal("20.0").subtract(new BigDecimal(i * 0.2)));
                record.setPrecipitation(new BigDecimal(i % 3 == 0 ? "10.0" : "0.0"));
                record.setSunshineHours(new BigDecimal("8.5").subtract(new BigDecimal(i * 0.2)));
                weatherRecordMapper.insert(record);
            }
        }
    }

    private void initSoilData(Long fieldId) {
        for (int i = 0; i < 10; i++) {
            LocalDate date = LocalDate.now().minusDays(i);
            
            Long existingSoil = soilRecordMapper.selectCount(
                new LambdaQueryWrapper<SoilRecord>()
                    .eq(SoilRecord::getFieldId, fieldId)
                    .eq(SoilRecord::getRecordDate, date)
            );
            
            if (existingSoil == 0) {
                SoilRecord record = new SoilRecord();
                record.setFieldId(fieldId);
                record.setRecordDate(date);
                record.setSoilMoisture10cm(new BigDecimal("25.5").subtract(new BigDecimal(i * 0.3)));
                record.setSoilMoisture30cm(new BigDecimal("22.0").subtract(new BigDecimal(i * 0.2)));
                soilRecordMapper.insert(record);
            }
        }
    }

    private void initNdviData(Long fieldId) {
        for (int i = 0; i < 8; i++) {
            LocalDate date = LocalDate.now().minusDays(i * 5);
            
            Long existingNdvi = ndviRecordMapper.selectCount(
                new LambdaQueryWrapper<NdviRecord>()
                    .eq(NdviRecord::getFieldId, fieldId)
                    .eq(NdviRecord::getRecordDate, date)
            );
            
            if (existingNdvi == 0) {
                NdviRecord record = new NdviRecord();
                record.setFieldId(fieldId);
                record.setRecordDate(date);
                double ndviValue = 0.35 + (Math.random() * 0.3);
                record.setNdviValue(new BigDecimal(String.format("%.2f", ndviValue)));
                record.setCreateTime(LocalDateTime.now());
                ndviRecordMapper.insert(record);
            }
        }
    }

    private void initSuggestionData(List<Long> fieldIds) {
        if (fieldIds.isEmpty()) {
            return;
        }

        Long existingSuggestions = suggestionMapper.selectCount(null);
        if (existingSuggestions > 0) {
            return;
        }

        for (Long fieldId : fieldIds) {
            Suggestion suggestion1 = new Suggestion();
            suggestion1.setFieldId(fieldId);
            suggestion1.setSuggestionDate(LocalDate.now().plusDays(1));
            suggestion1.setSuggestionType(1);
            suggestion1.setContent("NDVI偏低且未来无雨，建议立即灌溉");
            suggestion1.setQuantity(new BigDecimal("25"));
            suggestion1.setUnit("m³/亩");
            suggestion1.setReason("NDVI=0.35, 土壤湿度(10cm)=23.5%, 未来3天预报无雨");
            suggestion1.setStatus(1);
            suggestion1.setGeneratedBy("SYSTEM");
            suggestion1.setCreateTime(LocalDateTime.now());
            suggestionMapper.insert(suggestion1);

            Suggestion suggestion2 = new Suggestion();
            suggestion2.setFieldId(fieldId);
            suggestion2.setSuggestionDate(LocalDate.now().plusDays(2));
            suggestion2.setSuggestionType(2);
            suggestion2.setContent("长势正常，建议追肥");
            suggestion2.setQuantity(new BigDecimal("10"));
            suggestion2.setUnit("kg/亩");
            suggestion2.setReason("NDVI=0.45, 温度=24.5°C, 降水量=0.0mm");
            suggestion2.setStatus(0);
            suggestion2.setGeneratedBy("SYSTEM");
            suggestion2.setCreateTime(LocalDateTime.now());
            suggestionMapper.insert(suggestion2);

            Suggestion suggestion3 = new Suggestion();
            suggestion3.setFieldId(fieldId);
            suggestion3.setSuggestionDate(LocalDate.now().minusDays(1));
            suggestion3.setSuggestionType(3);
            suggestion3.setContent("发现病虫害迹象，建议施药防治");
            suggestion3.setQuantity(new BigDecimal("500"));
            suggestion3.setUnit("ml/亩");
            suggestion3.setReason("NDVI=0.40, 长势异常区域检测");
            suggestion3.setStatus(2);
            suggestion3.setGeneratedBy("SYSTEM");
            suggestion3.setCreateTime(LocalDateTime.now());
            suggestionMapper.insert(suggestion3);
        }
    }
}
