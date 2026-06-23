package com.example.agriculturalsystem.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.agriculturalsystem.dto.NdviSeriesDTO;
import com.example.agriculturalsystem.entity.NdviRecord;
import com.example.agriculturalsystem.mapper.NdviRecordMapper;
import com.example.agriculturalsystem.service.NdviRecordService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NdviRecordServiceImpl extends ServiceImpl<NdviRecordMapper, NdviRecord> implements NdviRecordService {

    private final NdviRecordMapper ndviRecordMapper;

    @Override
    public List<NdviRecord> getSeries(Long fieldId, LocalDate startDate, LocalDate endDate) {
        return ndviRecordMapper.selectByFieldAndDateRange(fieldId, startDate, endDate);
    }
}