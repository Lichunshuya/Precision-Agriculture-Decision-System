import request from "@/utils/request";
import { User, SysConfig, PageResult, ApiResult, OperationLog } from "@/types";

export const adminApi = {
  // 用户管理
  getUsers: (params: { page: number; size: number }) =>
    request.get<any, { data: ApiResult<PageResult<User>> }>("/admin/users", {
      params,
    }),

  createUser: (data: Partial<User>) =>
    request.post<any, { data: ApiResult<null> }>("/admin/users", data),

  updateUser: (id: number, data: Partial<User>) =>
    request.put<any, { data: ApiResult<null> }>(`/admin/users/${id}`, data),

  deleteUser: (id: number) =>
    request.delete<any, { data: ApiResult<null> }>(`/admin/users/${id}`),

  // 阈值配置
  updateThreshold: (data: {
    irrigationThreshold: string;
    fertilizationLow: string;
    fertilizationHigh: string;
  }) => request.put<any, { data: ApiResult<null> }>('/admin/threshold', data),

  getThreshold: () =>
    request.get<any, { data: ApiResult<{
      irrigationThreshold: string;
      fertilizationLow: string;
      fertilizationHigh: string;
    }> }>('/admin/threshold'),

  // 同步触发
  triggerSync: () =>
    request.post<any, { data: ApiResult<null> }>("/admin/sync/trigger"),

  // 日志
  getOperationLogs: (params: { page: number; size: number }) =>
    request.get<any, { data: ApiResult<PageResult<OperationLog>> }>(
      "/admin/logs/operation",
      { params },
    ),

  // 模型管理
  getModels: () =>
    request.get<any, { data: ApiResult<any[]> }>("/admin/models"),

  activateModel: (id: number) =>
    request.put<any, { data: ApiResult<null> }>(`/admin/models/activate/${id}`),

  uploadModel: (file: File, modelName: string, version: string) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("modelName", modelName);
    formData.append("version", version);
    return request.post<any, { data: ApiResult<null> }>(
      "/admin/models/upload",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
  },
};
