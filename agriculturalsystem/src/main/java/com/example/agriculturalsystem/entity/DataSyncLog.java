package com.example.agriculturalsystem.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("data_sync_log")
public class DataSyncLog {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String taskName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer status;
    private Integer processedFields;
    private Integer newRecords;
    private String errorMsg;
    private LocalDateTime createTime;
}