package com.example.agriculturalsystem.controller;

import com.example.agriculturalsystem.dto.StatisticsDTO;
import com.example.agriculturalsystem.service.StatisticsService;
import com.example.agriculturalsystem.utils.Result;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Api(tags = "统计分析")
@RestController
@RequestMapping("/api/statistics")
@RequiredArgsConstructor
public class StatisticsController {

    private final StatisticsService statisticsService;

    @GetMapping("/user")
    @ApiOperation("获取当前用户统计")
    public Result<StatisticsDTO> getUserStats() {
        return Result.success(statisticsService.getUserStatistics());
    }
}