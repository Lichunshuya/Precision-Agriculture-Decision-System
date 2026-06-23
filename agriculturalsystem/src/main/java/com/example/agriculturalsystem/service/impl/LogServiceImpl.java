package com.example.agriculturalsystem.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.agriculturalsystem.entity.OperationLog;
import com.example.agriculturalsystem.mapper.OperationLogMapper;
import com.example.agriculturalsystem.service.LogService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LogServiceImpl extends ServiceImpl<OperationLogMapper, OperationLog> implements LogService {

    @Override
    public void saveLog(OperationLog log) {
        this.save(log);
    }
}