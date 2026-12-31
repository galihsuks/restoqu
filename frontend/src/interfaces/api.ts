export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
export interface Pagination {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}
export interface Page<T> extends ApiResponse<T[]> {
  pagination: Pagination;
}
