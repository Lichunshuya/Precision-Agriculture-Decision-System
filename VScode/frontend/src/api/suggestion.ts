import request from "@/utils/request";
import { Suggestion, PageResult, ApiResult } from "@/types";

export const suggestionApi = {
  generate: (fieldId: number) =>
    request.post<any, { data: ApiResult<Suggestion> }>(
      `/suggestion/generate/${fieldId}`,
    ),

  list: (params: { page: number; size: number; status?: number }) =>
    request.get<any, { data: ApiResult<PageResult<Suggestion>> }>(
      "/suggestion/list",
      { params },
    ),

  execute: (suggestionId: number) =>
    request.put<any, { data: ApiResult<null> }>(
      `/suggestion/execute/${suggestionId}`,
    ),
};
