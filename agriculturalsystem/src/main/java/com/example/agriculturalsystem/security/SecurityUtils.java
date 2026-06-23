package com.example.agriculturalsystem.security;

import com.example.agriculturalsystem.entity.User;
import com.example.agriculturalsystem.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class SecurityUtils {

    private final UserMapper userMapper;

    /**
     * 获取当前登录用户的ID
     */
    public Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            log.error("获取当前用户ID失败：未认证");
            throw new RuntimeException("用户未认证");
        }
        Object principal = authentication.getPrincipal();
        if (principal instanceof UserDetails) {
            String username = ((UserDetails) principal).getUsername();
            User user = userMapper.selectByUsername(username);
            if (user == null) {
                log.error("获取当前用户ID失败：数据库中无用户 {}", username);
                throw new RuntimeException("用户不存在");
            }
            log.debug("当前用户: {}, ID: {}", username, user.getId());
            return user.getId();
        }
        log.error("获取当前用户ID失败：principal 类型非 UserDetails，实际类型 {}", principal.getClass().getName());
        throw new RuntimeException("获取用户信息失败");
    }

    /**
     * 获取当前登录用户名
     */
    public String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }
        Object principal = authentication.getPrincipal();
        if (principal instanceof UserDetails) {
            return ((UserDetails) principal).getUsername();
        }
        return principal.toString();
    }

    /**
     * 判断当前用户是否为管理员
     */
    public boolean isAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        log.debug("当前用户是否为管理员: {}", isAdmin);
        return isAdmin;
    }
}