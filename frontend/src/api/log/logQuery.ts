import { queryClient } from "@/lib/queryClient";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { LogQuery } from "@/interfaces/log";
import { queryKeys } from "../queryKeys";
import { logApi } from "./logApi";

export const useDeleteLogMutation = () =>
  useMutation({
    mutationFn: logApi.deleteByDate,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.logs }),
  });
export const useLogListQuery = (params: LogQuery) =>
  useQuery({
    queryKey: queryKeys.logList(params),
    queryFn: ({ signal }) => logApi.index(params, signal),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
