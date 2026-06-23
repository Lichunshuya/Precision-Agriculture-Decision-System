package com.example.agriculturalsystem.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.agriculturalsystem.dto.LoginDTO;
import com.example.agriculturalsystem.dto.RegisterDTO;
import com.example.agriculturalsystem.dto.UpdateProfileRequestDTO;
import com.example.agriculturalsystem.entity.User;
import com.example.agriculturalsystem.entity.UserRole;
import com.example.agriculturalsystem.mapper.SysRoleMapper;
import com.example.agriculturalsystem.mapper.UserRoleMapper;
import com.example.agriculturalsystem.security.SecurityUtils;
import com.example.agriculturalsystem.service.UserService;
import com.example.agriculturalsystem.utils.Result;
import com.example.agriculturalsystem.vo.UserProfileVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;


@Api(tags = "认证管理")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;
    private final SecurityUtils securityUtils;
    private final UserRoleMapper userRoleMapper;
    private final SysRoleMapper roleMapper;

    @ApiOperation("登录")
    @PostMapping("/login")
    public Result<Map<String, Object>> login(@Valid @RequestBody LoginDTO loginDTO) {
        return Result.success(userService.login(loginDTO.getUsername(), loginDTO.getPassword()));
    }

    @ApiOperation("注册")
    @PostMapping("/register")
    public Result<Void> register(@Valid @RequestBody RegisterDTO registerDTO) {
        User user = new User();
        user.setUsername(registerDTO.getUsername());
        user.setPassword(registerDTO.getPassword());
        user.setRealName(registerDTO.getRealName());
        user.setPhone(registerDTO.getPhone());
        user.setEmail(registerDTO.getEmail());
        userService.register(user);
        return Result.success("注册成功", null);
    }


    @ApiOperation("更新当前用户信息")
    @PutMapping("/profile")
    public Result<UserProfileVO> updateProfile(@Valid @RequestBody UpdateProfileRequestDTO request) {
        Long userId = securityUtils.getCurrentUserId();
        User updatedUser = userService.updateProfile(userId, request);

        List<UserRole> userRoles = userRoleMapper.selectList(
                new LambdaQueryWrapper<UserRole>().eq(UserRole::getUserId, userId));
        List<String> roles = userRoles.stream()
                .map(ur -> roleMapper.selectById(ur.getRoleId()).getRoleCode())
                .collect(Collectors.toList());

        UserProfileVO vo = new UserProfileVO();
        BeanUtils.copyProperties(updatedUser, vo);
        vo.setRoles(roles);
        return Result.success(vo);
    }
}