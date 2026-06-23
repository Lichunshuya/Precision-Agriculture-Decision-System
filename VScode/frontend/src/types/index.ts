export interface User {
  id: number;
  username: string;
  password?: string;
  realName?: string;
  phone?: string;
  email?: string;
  avatar?: string;
  status: number;
  roles?: string[];
  lastLoginTime?: string;
  createTime?: string;
  updateTime?: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  username: string;
  realName: string;
  phone?: string;
  email?: string;
  roles?: string[];
}

export interface Field {
  id: number;
  fieldCode: string;
  fieldName: string;
  userId: number;
  userName?: string;
  cropTypeId?: number;
  cropName?: string;
  area?: number;
  boundary: string;
  soilType?: string;
  plantingDate?: string;
  expectedHarvestDate?: string;
  status: number;
  createTime?: string;
  updateTime?: string;
}

export interface NdviRecord {
  id: number;
  fieldId: number;
  recordDate: string;
  ndviValue: number;
  ndviMin?: number;
  ndviMax?: number;
  ndviStd?: number;
  cloudCover?: number;
  imageId?: string;
  createTime?: string;
}

export interface Suggestion {
  id: number;
  fieldId: number;
  fieldName?: string;
  suggestionDate: string;
  suggestionType: number;
  suggestionTypeName?: string;
  content: string;
  quantity?: number;
  unit?: string;
  reason?: string;
  status: number;
  statusName?: string;
  generatedBy: string;
  reviewerId?: number;
  reviewTime?: string;
  pushTime?: string;
  createTime?: string;
}

export interface SuggestionFeedback {
  id: number;
  suggestionId: number;
  userId: number;
  executionDate?: string;
  executedQuantity?: number;
  remark?: string;
  createTime?: string;
}

export interface StatisticsDTO {
  totalFields?: number;
  totalUsers?: number;
  avgNdvi?: number;
  avgSoilMoisture?: number;
  avgSoilMoisture30cm?: number;
  predictedRainfall?: number;
  totalSuggestions?: number;
  unreadSuggestions?: number;
  warningFields?: number;
  cropDistribution?: Record<string, number>;
  suggestionStatusStats?: Record<string, number>;
}

export interface SysConfig {
  id: number;
  configKey: string;
  configValue: string;
  description?: string;
  updateTime?: string;
}

export interface OperationLog {
  id: number;
  userId?: number;
  username?: string;
  operation: string;
  method?: string;
  params?: string;
  ip?: string;
  status: number;
  errorMsg?: string;
  executionTime?: number;
  createTime?: string;
}

export interface DataSyncLog {
  id: number;
  taskName: string;
  startTime: string;
  endTime?: string;
  status: number;
  processedFields?: number;
  newRecords?: number;
  errorMsg?: string;
  createTime?: string;
}

export interface ClassificationResult {
  className: string;
  cropName: string;
  confidence: number;
}

export interface ModelMetadata {
  modelName: string;
  activeFilePath?: string;
  inputChannels: number;
  inputHeight: number;
  inputWidth: number;
  numClasses: number;
  classNames: string[];
  loaded: boolean;
}

export interface ModelVersion {
  id: number;
  modelName: string;
  version: string;
  filePath: string;
  accuracy?: number;
  isActive: number;
  uploadTime?: string;
  uploaderId?: number;
}

export interface SingleModelResult {
  modelName: string;
  className: string;
  cropName: string;
  confidence: number;
  probabilities: number[];
}

export interface ModelCompareResult {
  results: SingleModelResult[];
  totalModels: number;
}

export interface CropType {
  id: number;
  cropName: string;
  cropCode?: string;
  growthCycle?: number;
  ndviLowThreshold?: number;
  ndviHighThreshold?: number;
}

export interface WeatherRecord {
  id: number;
  fieldId: number;
  recordDate: string;
  avgTemp?: number;
  maxTemp?: number;
  minTemp?: number;
  precipitation?: number;
  sunshineHours?: number;
  createTime?: string;
}

export interface SoilRecord {
  id: number;
  fieldId: number;
  recordDate: string;
  soilMoisture10cm?: number;
  soilMoisture30cm?: number;
  createTime?: string;
}

export interface PageResult<T> {
  records: T[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

export interface ApiResult<T> {
  code: number;
  message: string;
  data: T;
}

// 请求参数类型
export interface LoginParams {
  username: string;
  password: string;
}

export interface RegisterParams {
  username: string;
  password: string;
  realName?: string;
  phone?: string;
  email?: string;
}

export interface PageParams {
  page: number;
  size: number;
}

export interface ThresholdConfigParams {
  irrigationThreshold: string;
  fertilizationLow: string;
  fertilizationHigh: string;
}

export interface UpdateProfileRequest {
  realName?: string;
  phone?: string;
  email?: string;
}
