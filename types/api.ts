export type ApiResponse<T> = {
  data: T;
  message?: string;
  success: boolean;
};

export type PagedResponse<T> = {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};
