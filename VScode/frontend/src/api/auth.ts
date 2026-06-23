import request from "@/utils/request";
import { LoginResponse, User, ApiResult, UpdateProfileRequest } from "@/types";

export const authApi = {
  login: (data: { username: string; password: string }) =>
    request.post<any, { data: ApiResult<LoginResponse> }>("/auth/login", data),

  register: (data: {
    username: string;
    password: string;
    realName?: string;
    phone?: string;
    email?: string;
  }) => request.post<any, { data: ApiResult<null> }>("/auth/register", data),

  getCurrentUser: () =>
    request.get<any, { data: ApiResult<User> }>("/auth/info"),

  updateProfile: (data: UpdateProfileRequest) =>
    request.put<any, { data: ApiResult<User> }>("/auth/profile", data), // 新增
};
