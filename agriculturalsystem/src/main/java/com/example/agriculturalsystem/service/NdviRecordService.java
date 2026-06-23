package com.example.agriculturalsystem.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.agriculturalsystem.dto.NdviSeriesDTO;
import com.example.agriculturalsystem.entity.NdviRecord;
import java.time.LocalDate;
import java.util.List;

public interface NdviRecordService extends IService<NdviRecord> {
    List<NdviRecord> getSeries(Long fieldId, LocalDate startDate, LocalDate endDate);
}