package com.example.agriculturalsystem.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.agriculturalsystem.entity.NdviRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.time.LocalDate;
import java.util.List;

@Mapper
public interface NdviRecordMapper extends BaseMapper<NdviRecord> {
    List<NdviRecord> selectByFieldAndDateRange(@Param("fieldId") Long fieldId,
                                               @Param("startDate") LocalDate startDate,
                                               @Param("endDate") LocalDate endDate);
}