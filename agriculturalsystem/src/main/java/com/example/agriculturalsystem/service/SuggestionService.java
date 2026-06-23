package com.example.agriculturalsystem.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.example.agriculturalsystem.dto.SuggestionDTO;
import com.example.agriculturalsystem.entity.Suggestion;

public interface SuggestionService extends IService<Suggestion> {
    Suggestion generateForField(Long fieldId);
    Page<SuggestionDTO> getUserSuggestions(Integer page, Integer size, Integer status);
    void executeSuggestion(Long suggestionId);
}