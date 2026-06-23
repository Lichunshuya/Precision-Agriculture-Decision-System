package com.example.agriculturalsystem.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.agriculturalsystem.dto.FieldDTO;
import com.example.agriculturalsystem.entity.Field;
import com.example.agriculturalsystem.entity.SoilRecord;
import com.example.agriculturalsystem.entity.User;
import com.example.agriculturalsystem.entity.WeatherRecord;
import com.example.agriculturalsystem.mapper.SoilRecordMapper;
import com.example.agriculturalsystem.mapper.WeatherRecordMapper;
import com.example.agriculturalsystem.service.FieldService;
import com.example.agriculturalsystem.utils.Result;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import javax.validation.Valid;
import java.util.List;
import com.example.agriculturalsystem.service.UserService;

@Api(tags = "农田管理")
@RestController
@RequestMapping("/api/field")
@RequiredArgsConstructor
public class FieldController {

    private final FieldService fieldService;
    private final UserService userService;
    private final WeatherRecordMapper weatherRecordMapper;
    private final SoilRecordMapper soilRecordMapper;



    @GetMapping("/list")
    @ApiOperation("获取地块列表")
    public Result<Page<Field>> list(@RequestParam(defaultValue = "1") int page,
                                    @RequestParam(defaultValue = "10") int size) {
        return Result.success(fieldService.getUserFields(page, size));
    }

//    @PostMapping
//    @ApiOperation("新增地块")
//    @PreAuthorize("hasAnyRole('ADMIN', 'FARMER')")
//    public Result<Field> add(@Valid @RequestBody FieldDTO fieldDTO) {
//        return Result.success(fieldService.addField(fieldDTO));
//    }

    @PostMapping
    @ApiOperation("新增地块")
    @PreAuthorize("hasAnyRole('ADMIN', 'FARMER')")
    public Result<Field> add(@Valid @RequestBody FieldDTO fieldDTO) {
        return Result.success(fieldService.addField(fieldDTO));
    }

    @PutMapping("/{id}")
    @ApiOperation("编辑地块")
    public Result<Field> update(@PathVariable Long id, @Valid @RequestBody FieldDTO fieldDTO) {
        fieldDTO.setId(id);
        return Result.success(fieldService.updateField(fieldDTO));
    }

    @DeleteMapping("/{id}")
    @ApiOperation("删除地块")
    public Result<Void> delete(@PathVariable Long id) {
        fieldService.deleteField(id);
        return Result.success(null);
    }

    @GetMapping("/by-point")
    @ApiOperation("按坐标点查询地块")
    public Result<Field> getByPoint(@RequestParam double lon, @RequestParam double lat) {
        return Result.success(fieldService.findByPoint(lon, lat));
    }

    @GetMapping("/users/simple")
    @ApiOperation("获取用户简表（管理员用）")
    @PreAuthorize("hasRole('ADMIN')")
    public Result<List<User>> getSimpleUsers() {
        List<User> users = userService.list();
        return Result.success(users);
    }

    @GetMapping("/{fieldId}/weather-records")
    @ApiOperation("获取地块的气象数据")
    public Result<Page<WeatherRecord>> getWeatherRecords(@PathVariable Long fieldId, 
                                                       @RequestParam(defaultValue = "1") int page, 
                                                       @RequestParam(defaultValue = "10") int size) {
        Page<WeatherRecord> weatherPage = weatherRecordMapper.selectPage(
                new Page<>(page, size),
                new LambdaQueryWrapper<WeatherRecord>()
                        .eq(WeatherRecord::getFieldId, fieldId)
                        .orderByDesc(WeatherRecord::getRecordDate)
        );
        return Result.success(weatherPage);
    }

    @GetMapping("/{fieldId}/soil-records")
    @ApiOperation("获取地块的土壤数据")
    public Result<Page<SoilRecord>> getSoilRecords(@PathVariable Long fieldId, 
                                                  @RequestParam(defaultValue = "1") int page, 
                                                  @RequestParam(defaultValue = "10") int size) {
        Page<SoilRecord> soilPage = soilRecordMapper.selectPage(
                new Page<>(page, size),
                new LambdaQueryWrapper<SoilRecord>()
                        .eq(SoilRecord::getFieldId, fieldId)
                        .orderByDesc(SoilRecord::getRecordDate)
        );
        return Result.success(soilPage);
    }
}