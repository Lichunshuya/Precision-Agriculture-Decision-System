package com.example.agriculturalsystem.vo;

import lombok.Data;
import java.util.List;

@Data
public class UserProfileVO {
    private Long id;
    private String username;
    private String realName;
    private String phone;
    private String email;
    private String avatar;
    private Integer status;
    private List<String> roles;
}