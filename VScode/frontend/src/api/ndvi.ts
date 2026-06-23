import request from "@/utils/request";
import { NdviRecord, ApiResult } from "@/types";

export const ndviApi = {
  getSeries: (fieldId: number, start: string, end: string) =>
    request.get<any, { data: ApiResult<NdviRecord[]> }>(
      `/ndvi/series/${fieldId}`,
      {
        params: { start, end },
      },
    ),
};
