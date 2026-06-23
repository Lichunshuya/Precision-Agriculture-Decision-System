import request from "@/utils/request";
import { Field, PageResult, ApiResult, User, WeatherRecord, SoilRecord } from "@/types";

export const fieldApi = {
  list: (params: { page: number; size: number }) =>
    request.get<any, { data: ApiResult<PageResult<Field>> }>("/field/list", {
      params,
    }),

  getById: (id: number) =>
    request.get<any, { data: ApiResult<Field> }>(`/field/${id}`),

  create: (data: Partial<Field>) =>
    request.post<any, { data: ApiResult<Field> }>("/field", data),

  update: (id: number, data: Partial<Field>) =>
    request.put<any, { data: ApiResult<Field> }>(`/field/${id}`, data),

  delete: (id: number) =>
    request.delete<any, { data: ApiResult<null> }>(`/field/${id}`),

  findByPoint: (lon: number, lat: number) =>
    request.get<any, { data: ApiResult<Field> }>("/field/by-point", {
      params: { lon, lat },
    }),

  getAllWithUser: (params: { page: number; size: number }) =>
    request.get<any, { data: ApiResult<PageResult<Field>> }>(
      "/admin/fields/all",
      { params },
    ),

  getSimpleUsers: () =>
    request.get<any, { data: ApiResult<User[]> }>("/field/users/simple"),

  // 获取地块的气象数据
  getWeatherRecords: (fieldId: number, params: { page?: number; size?: number }) =>
    request.get<any, { data: ApiResult<PageResult<WeatherRecord>> }>(
      `/field/${fieldId}/weather-records`,
      { params },
    ),

  // 获取地块的土壤数据
  getSoilRecords: (fieldId: number, params: { page?: number; size?: number }) =>
    request.get<any, { data: ApiResult<PageResult<SoilRecord>> }>(
      `/field/${fieldId}/soil-records`,
      { params },
    ),
};
