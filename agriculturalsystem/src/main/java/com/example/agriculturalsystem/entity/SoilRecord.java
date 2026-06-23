package com.example.agriculturalsystem.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("soil_record")
public class SoilRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long fieldId;
    private LocalDate recordDate;
    @TableField("soil_moisture_10cm")
    private BigDecimal soilMoisture10cm;
    @TableField("soil_moisture_30cm")
    private BigDecimal soilMoisture30cm;
    private LocalDateTime createTime;
}