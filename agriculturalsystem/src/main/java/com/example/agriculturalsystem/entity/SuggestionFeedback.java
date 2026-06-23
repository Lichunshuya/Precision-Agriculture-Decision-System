package com.example.agriculturalsystem.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("suggestion_feedback")
public class SuggestionFeedback {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long suggestionId;
    private Long userId;
    private LocalDate executionDate;
    private BigDecimal executedQuantity;
    private String remark;
    private LocalDateTime createTime;
}