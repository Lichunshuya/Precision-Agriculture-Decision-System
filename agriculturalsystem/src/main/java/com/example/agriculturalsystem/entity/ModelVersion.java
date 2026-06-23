package com.example.agriculturalsystem.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("model_version")
public class ModelVersion {
    @TableId(type = IdType.AUTO)
    private Integer id;
    private String modelName;
    private String version;
    private String filePath;
    private BigDecimal accuracy;
    private Integer isActive;
    private LocalDateTime uploadTime;
    private Long uploaderId;
}