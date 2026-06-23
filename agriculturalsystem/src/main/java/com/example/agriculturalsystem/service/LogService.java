package com.example.agriculturalsystem.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.agriculturalsystem.entity.OperationLog;

public interface LogService extends IService<OperationLog> {
    void saveLog(OperationLog log);
}