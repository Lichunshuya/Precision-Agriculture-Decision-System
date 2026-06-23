package com.example.agriculturalsystem.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("ndvi_record")
public class NdviRecord {
    @TableId(type = IdType.AUTO)
    private Long id;

    private Long fieldId;
    private LocalDate recordDate;
    private BigDecimal ndviValue;
    private BigDecimal ndviMin;
    private BigDecimal ndviMax;
    private BigDecimal ndviStd;
    private BigDecimal cloudCover;
    private String imageId;

    // 插入时永不包含此字段，让数据库自动填充
    @TableField(insertStrategy = FieldStrategy.NEVER)
    private LocalDateTime createTime;
}