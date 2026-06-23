import request from "@/utils/request";
import { ApiResult, ClassificationResult, ModelVersion, ModelCompareResult, ModelMetadata } from "@/types";

export const modelApi = {
  classify: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request.post<any, { data: ApiResult<ClassificationResult> }>(
      "/model/classify",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
  },

  classifyAndUpdate: (fieldId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request.post<any, { data: ApiResult<{ className: string; cropName: string; confidence: number; cropTypeId: number | null }> }>(
      `/model/classify/field/${fieldId}`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
  },

  getModelMetadata: () =>
    request.get<any, { data: ApiResult<ModelMetadata> }>("/model/metadata"),

  getModels: () =>
    request.get<any, { data: ApiResult<ModelVersion[]> }>("/admin/models"),

  activateModel: (id: number) =>
    request.put<any, { data: ApiResult<null> }>(`/admin/models/activate/${id}`),

  uploadModel: (file: File, modelName: string, version: string, accuracy?: number) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("modelName", modelName);
    formData.append("version", version);
    if (accuracy !== undefined) {
      formData.append("accuracy", String(accuracy));
    }
    return request.post<any, { data: ApiResult<null> }>(
      "/admin/models/upload",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
  },

  compare: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request.post<any, { data: ApiResult<ModelCompareResult> }>(
      "/model/compare",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
  },
};
