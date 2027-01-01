import { api } from "../axios";
import type { Region } from "@/interfaces/address";
import type { ApiResponse } from "@/interfaces/api";
const parent = {
  provinces: "",
  regencies: "province_code",
  districts: "regency_code",
  villages: "district_code",
};

export type Level = keyof typeof parent;

export const regionApi = {
  index: async (level: Level, code: string, keywords?: string, signal?: AbortSignal) => {
    const params = parent[level] ? { [parent[level]]: code } : undefined;
    return (
      await api.get<ApiResponse<Region[]>>("/regions/" + level, {
        params: { ...params, keywords },
        signal,
      })
    ).data.data;
  },
};
