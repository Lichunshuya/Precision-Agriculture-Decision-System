package com.example.agriculturalsystem.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;

@Data
@TableName("crop_type")
public class CropType {
    @TableId(type = IdType.AUTO)
    private Integer id;
    private String cropName;
    private String cropCode;
    private Integer growthCycle;
    private BigDecimal ndviLowThreshold;
    private BigDecimal ndviHighThreshold;
}