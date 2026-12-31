import axios from "axios";

export const errorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string }>(error))
    return error.response?.data?.message || error.message;
  return error instanceof Error ? error.message : "";
};
