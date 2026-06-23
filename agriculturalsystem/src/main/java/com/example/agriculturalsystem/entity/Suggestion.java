package com.example.agriculturalsystem.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("suggestion")
public class Suggestion {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long fieldId;
    private LocalDate suggestionDate;
    private Integer suggestionType;
    private String content;
    private BigDecimal quantity;
    private String unit;
    private String reason;
    private Integer status;
    private String generatedBy;
    private Long reviewerId;
    private LocalDateTime reviewTime;
    private LocalDateTime pushTime;
//    @TableField(fill = FieldFill.INSERT)
//    private LocalDateTime createTime;
    @TableField(insertStrategy = FieldStrategy.NEVER)
    private LocalDateTime createTime;
}