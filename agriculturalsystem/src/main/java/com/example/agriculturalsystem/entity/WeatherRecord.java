package com.example.agriculturalsystem.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("weather_record")
public class WeatherRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long fieldId;
    private LocalDate recordDate;
    private BigDecimal avgTemp;
    private BigDecimal maxTemp;
    private BigDecimal minTemp;
    private BigDecimal precipitation;
    private BigDecimal sunshineHours;
    private LocalDateTime createTime;
}