export type ApiResponse<T> = {
  code?: number | string;
  message?: string;
  msg?: string;
  data?: T;
  requestId?: string;
};

export type PageResult<T> = {
  records: T[];
  total: number;
  page: number;
  pageSize: number;
};
