import { api } from "../axios";
import type { Address } from "@/interfaces/address";
import type { ApiResponse } from "@/interfaces/api";
const path = "/delivery-addresses";

export const addressApi = {
  index: async () => (await api.get<ApiResponse<Address[]>>(path)).data.data,
  remove: async (id: string) => {
    await api.delete(path + "/" + id);
  },
  save: async ({ id, body }: { id?: string; body: Omit<Address, "_id"> }) => {
    if (id) await api.patch(path + "/" + id, body);
    else await api.post(path, body);
  },
};
