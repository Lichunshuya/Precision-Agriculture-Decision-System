package com.example.agriculturalsystem.config;

import com.example.agriculturalsystem.service.ModelVersionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class ModelInitRunner implements CommandLineRunner {

    private final ModelVersionService modelVersionService;

    @Override
    public void run(String... args) {
        log.info("===== 开始自动注册模型文件 =====");
        try {
            modelVersionService.initModelsFromDirectory();
        } catch (Exception e) {
            log.warn("模型自动初始化失败: {}", e.getMessage());
        }
        log.info("===== 模型注册完成 =====");
    }
}
