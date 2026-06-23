import request from "@/utils/request";
import { StatisticsDTO, ApiResult } from "@/types";

export const statisticsApi = {
  getUserStats: () =>
    request.get<any, { data: ApiResult<StatisticsDTO> }>("/statistics/user"),
};
