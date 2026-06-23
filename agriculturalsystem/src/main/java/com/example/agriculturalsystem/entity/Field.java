package com.example.agriculturalsystem.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import org.apache.ibatis.type.JdbcType;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("field")
public class Field {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String fieldCode;
    private String fieldName;
    private Long userId;
    private Integer cropTypeId;
    private BigDecimal area;

    // 关键：强制作为字符串处理，避免二进制乱码
    @TableField(jdbcType = JdbcType.VARCHAR)
    private String boundary;

    private String soilType;
    private LocalDate plantingDate;
    private LocalDate expectedHarvestDate;
    private Integer status;

    @TableField(insertStrategy = FieldStrategy.NEVER, updateStrategy = FieldStrategy.NEVER)
    private LocalDateTime createTime;

    @TableField(insertStrategy = FieldStrategy.NEVER, updateStrategy = FieldStrategy.NEVER)
    private LocalDateTime updateTime;

    // 用于联查用户名（非数据库字段）
    @TableField(exist = false)
    private String userName;
}