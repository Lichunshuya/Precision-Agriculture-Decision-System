package com.example.agriculturalsystem.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.agriculturalsystem.dto.ThresholdConfigDTO;
import com.example.agriculturalsystem.dto.UserDTO;
import com.example.agriculturalsystem.entity.*;
import com.example.agriculturalsystem.mapper.*;
import com.example.agriculturalsystem.service.FieldService;
import com.example.agriculturalsystem.service.GeeSyncService;
import com.example.agriculturalsystem.service.ModelVersionService;
import com.example.agriculturalsystem.utils.Result;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.validation.Valid;
import java.io.File;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Api(tags = "管理员功能")
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final SysConfigMapper configMapper;
    private final UserMapper userMapper;
    private final UserRoleMapper userRoleMapper;
    private final SysRoleMapper roleMapper;
    private final PasswordEncoder passwordEncoder;
    private final GeeSyncService geeSyncService;
    private final ModelVersionService modelVersionService;
    private final OperationLogMapper operationLogMapper;
    private final DataSyncLogMapper dataSyncLogMapper;
    private final FieldMapper fieldMapper;
    private final FieldService fieldService;

    @Value("${model.onnx-path}")
    private String defaultModelPath;

    @PutMapping("/threshold")
    @ApiOperation("配置NDVI阈值")
    @Transactional
    public Result<Void> updateThreshold(@Valid @RequestBody ThresholdConfigDTO dto) {
        updateConfig("ndvi.irrigation.threshold", dto.getIrrigationThreshold());
        updateConfig("ndvi.fertilization.threshold_low", dto.getFertilizationLow());
        updateConfig("ndvi.fertilization.threshold_high", dto.getFertilizationHigh());
        return Result.success(null);
    }

    @GetMapping("/threshold")
    @ApiOperation("获取NDVI阈值配置")
    public Result<ThresholdConfigDTO> getThreshold() {
        ThresholdConfigDTO dto = new ThresholdConfigDTO();
        dto.setIrrigationThreshold(getConfigValue("ndvi.irrigation.threshold", "0.3"));
        dto.setFertilizationLow(getConfigValue("ndvi.fertilization.threshold_low", "0.4"));
        dto.setFertilizationHigh(getConfigValue("ndvi.fertilization.threshold_high", "0.6"));
        return Result.success(dto);
    }

    private String getConfigValue(String key, String defaultValue) {
        SysConfig config = configMapper.selectOne(new LambdaQueryWrapper<SysConfig>().eq(SysConfig::getConfigKey, key));
        return config != null ? config.getConfigValue() : defaultValue;
    }

    private void updateConfig(String key, String value) {
        SysConfig config = configMapper.selectOne(new LambdaQueryWrapper<SysConfig>().eq(SysConfig::getConfigKey, key));
        if (config != null) {
            config.setConfigValue(value);
            configMapper.updateById(config);
        } else {
            config = new SysConfig();
            config.setConfigKey(key);
            config.setConfigValue(value);
            config.setDescription("系统配置");
            configMapper.insert(config);
        }
    }

    @GetMapping("/users")
    @ApiOperation("获取所有用户（分页）")
    public Result<Page<UserDTO>> getAllUsers(@RequestParam(defaultValue = "1") Integer page,
                                             @RequestParam(defaultValue = "10") Integer size) {
        Page<User> userPage = userMapper.selectPage(new Page<>(page, size), null);
        Page<UserDTO> dtoPage = new Page<>(page, size, userPage.getTotal());
        List<UserDTO> dtos = userPage.getRecords().stream().map(u -> {
            UserDTO dto = new UserDTO();
            BeanUtils.copyProperties(u, dto);
            List<UserRole> userRoles = userRoleMapper.selectList(new LambdaQueryWrapper<UserRole>().eq(UserRole::getUserId, u.getId()));
            List<String> roles = userRoles.stream()
                    .map(ur -> roleMapper.selectById(ur.getRoleId()).getRoleCode())
                    .collect(Collectors.toList());
            dto.setRoles(roles);
            return dto;
        }).collect(Collectors.toList());
        dtoPage.setRecords(dtos);
        return Result.success(dtoPage);
    }

    @PostMapping("/users")
    @ApiOperation("新增用户")
    @Transactional
    public Result<Void> addUser(@Valid @RequestBody UserDTO dto) {
        if (userMapper.selectCount(new LambdaQueryWrapper<User>().eq(User::getUsername, dto.getUsername())) > 0) {
            return Result.error("用户名已存在");
        }
        User user = new User();
        BeanUtils.copyProperties(dto, user);
        user.setPassword(passwordEncoder.encode("123456")); // 默认密码
        user.setStatus(1);  // 默认启用
        userMapper.insert(user);
        if (dto.getRoles() != null && !dto.getRoles().isEmpty()) {
            for (String roleCode : dto.getRoles()) {
                SysRole role = roleMapper.selectOne(new LambdaQueryWrapper<SysRole>().eq(SysRole::getRoleCode, roleCode));
                if (role != null) {
                    UserRole ur = new UserRole();
                    ur.setUserId(user.getId());
                    ur.setRoleId(role.getId());
                    userRoleMapper.insert(ur);
                }
            }
        }
        return Result.success("新增成功", null);
    }

    @PutMapping("/users/{id}")
    @ApiOperation("更新用户")
    @Transactional
    public Result<Void> updateUser(@PathVariable Long id, @Valid @RequestBody UserDTO dto) {
        User user = userMapper.selectById(id);
        if (user == null) {
            return Result.error("用户不存在");
        }
        // 手动复制需要更新的字段，避免 BeanUtils 忽略某些字段
        user.setRealName(dto.getRealName());
        user.setPhone(dto.getPhone());
        user.setEmail(dto.getEmail());
        user.setStatus(dto.getStatus());  // 关键：确保状态更新
        userMapper.updateById(user);

        // 更新角色
        userRoleMapper.delete(new LambdaQueryWrapper<UserRole>().eq(UserRole::getUserId, id));
        if (dto.getRoles() != null) {
            for (String roleCode : dto.getRoles()) {
                SysRole role = roleMapper.selectOne(new LambdaQueryWrapper<SysRole>().eq(SysRole::getRoleCode, roleCode));
                if (role != null) {
                    UserRole ur = new UserRole();
                    ur.setUserId(id);
                    ur.setRoleId(role.getId());
                    userRoleMapper.insert(ur);
                }
            }
        }
        return Result.success("更新成功", null);
    }

    @DeleteMapping("/users/{id}")
    @ApiOperation("删除用户")
    @Transactional
    public Result<Void> deleteUser(@PathVariable Long id) {
        userMapper.deleteById(id);
        userRoleMapper.delete(new LambdaQueryWrapper<UserRole>().eq(UserRole::getUserId, id));
        return Result.success("删除成功", null);
    }

    @PostMapping("/sync/trigger")
    @ApiOperation("触发GEE数据同步")
    public Result<Void> triggerSync() {
        geeSyncService.syncNdviForAllFields();
        return Result.success("同步任务已触发", null);
    }

    @GetMapping("/sync/logs")
    @ApiOperation("获取同步任务日志")
    public Result<Page<DataSyncLog>> getSyncLogs(@RequestParam(defaultValue = "1") Integer page,
                                                 @RequestParam(defaultValue = "10") Integer size) {
        Page<DataSyncLog> logPage = dataSyncLogMapper.selectPage(new Page<>(page, size),
                new LambdaQueryWrapper<DataSyncLog>().orderByDesc(DataSyncLog::getCreateTime));
        return Result.success(logPage);
    }

    @GetMapping("/logs/operation")
    @ApiOperation("获取操作日志")
    public Result<Page<OperationLog>> getOperationLogs(@RequestParam(defaultValue = "1") Integer page,
                                                       @RequestParam(defaultValue = "20") Integer size) {
        Page<OperationLog> logPage = operationLogMapper.selectPage(new Page<>(page, size),
                new LambdaQueryWrapper<OperationLog>().orderByDesc(OperationLog::getCreateTime));
        return Result.success(logPage);
    }

    @GetMapping("/models")
    @ApiOperation("获取模型版本列表")
    public Result<List<ModelVersion>> getModelVersions() {
        List<ModelVersion> models = modelVersionService.getAllModels();
        return Result.success(models);
    }

    @PutMapping("/models/activate/{id}")
    @ApiOperation("激活模型版本并运行时切换")
    public Result<Void> activateModel(@PathVariable Integer id) {
        try {
            boolean success = modelVersionService.activateModel(id);
            if (success) {
                return Result.success("激活成功，模型已切换", null);
            } else {
                return Result.error("激活失败，模型不存在或路径为空");
            }
        } catch (Exception e) {
            log.error("模型激活异常: {}", e.getMessage());
            return Result.error("激活失败: " + e.getMessage());
        }
    }

    @PostMapping("/models/upload")
    @ApiOperation("上传新的ONNX模型文件")
    public Result<Void> uploadModel(@RequestParam("file") MultipartFile file,
                                    @RequestParam("modelName") String modelName,
                                    @RequestParam(value = "version", defaultValue = "1.0.0") String version,
                                    @RequestParam(value = "accuracy", required = false) BigDecimal accuracy) {
        try {
            String originalName = file.getOriginalFilename();
            if (originalName == null || !originalName.endsWith(".onnx")) {
                return Result.error("仅支持.onnx模型文件");
            }

            String uploadDir = System.getProperty("user.dir") + "/src/main/resources/models/";
            File dir = new File(uploadDir);
            if (!dir.exists()) dir.mkdirs();

            String filePath = uploadDir + UUID.randomUUID() + "_" + originalName;
            File dest = new File(filePath);
            file.transferTo(dest);

            modelVersionService.uploadModel(modelName, version, "models/" + originalName, accuracy, 0L);

            return Result.success("模型上传成功", null);
        } catch (Exception e) {
            return Result.error("上传失败: " + e.getMessage());
        }
    }

    @GetMapping("/stats/overview")
    @ApiOperation("系统概览统计")
    public Result<Object> getOverviewStats() {
        Long userCount = userMapper.selectCount(null);
        Long fieldCount = fieldMapper.selectCount(null);
        return Result.success(java.util.Map.of(
                "userCount", userCount,
                "fieldCount", fieldCount
        ));
    }

    @GetMapping("/fields/all")
    @ApiOperation("获取所有地块（含用户名）")
    public Result<Page<Field>> getAllFields(@RequestParam(defaultValue = "1") int page,
                                            @RequestParam(defaultValue = "10") int size) {
        return Result.success(fieldService.getAllFieldsWithUser(page, size));
    }
}