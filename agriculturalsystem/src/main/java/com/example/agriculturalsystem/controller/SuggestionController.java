package com.example.agriculturalsystem.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.agriculturalsystem.dto.SuggestionDTO;
import com.example.agriculturalsystem.entity.Suggestion;
import com.example.agriculturalsystem.service.SuggestionService;
import com.example.agriculturalsystem.utils.Result;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@Api(tags = "智能决策")
@RestController
@RequestMapping("/api/suggestion")
@RequiredArgsConstructor
public class SuggestionController {

    private final SuggestionService suggestionService;

    @PostMapping("/generate/{fieldId}")
    @ApiOperation("为地块生成建议（管理员）")
    @PreAuthorize("hasRole('ADMIN')")
    public Result<Suggestion> generate(@PathVariable Long fieldId) {
        return Result.success(suggestionService.generateForField(fieldId));
    }

    @GetMapping("/list")
    @ApiOperation("获取当前用户的建议列表")
    public Result<Page<SuggestionDTO>> list(@RequestParam(defaultValue = "1") Integer page,
                                            @RequestParam(defaultValue = "10") Integer size,
                                            @RequestParam(required = false) Integer status) {
        return Result.success(suggestionService.getUserSuggestions(page, size, status));
    }

    @PutMapping("/execute/{suggestionId}")
    @ApiOperation("标记建议已执行")
    public Result<Void> execute(@PathVariable Long suggestionId) {
        suggestionService.executeSuggestion(suggestionId);
        return Result.success(null);
    }
}