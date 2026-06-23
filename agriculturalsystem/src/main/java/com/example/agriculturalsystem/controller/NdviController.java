package com.example.agriculturalsystem.controller;

import com.example.agriculturalsystem.dto.NdviSeriesDTO;
import com.example.agriculturalsystem.entity.NdviRecord;
import com.example.agriculturalsystem.service.NdviRecordService;
import com.example.agriculturalsystem.utils.Result;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@Api(tags = "NDVI数据")
@RestController
@RequestMapping("/api/ndvi")
@RequiredArgsConstructor
public class NdviController {

    private final NdviRecordService ndviRecordService;

    @GetMapping("/series/{fieldId}")
    @ApiOperation("获取NDVI时序")
    public Result<List<NdviRecord>> getSeries(@PathVariable Long fieldId,
                                              @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
                                              @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        List<NdviRecord> records = ndviRecordService.getSeries(fieldId, start, end);
        return Result.success(records);
    }
}