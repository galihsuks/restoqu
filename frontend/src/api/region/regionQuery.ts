import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../queryKeys";
import { regionApi, type Level } from "./regionApi";

export const useRegionQuery = (level: Level, code: string, active: boolean) =>
  useQuery({
    queryKey: queryKeys.region(level, code),
    queryFn: () => regionApi.index(level, code),
    enabled: active && (level === "provinces" || !!code),
    staleTime: Infinity,
  });
