import { api } from "../axios";
import type { ApiResponse, Page } from "@/interfaces/api";
import type { Order, Invoice } from "@/interfaces/order";
import type { OrderStatus } from "@/constants/orderStatus";

export const orderApi = {
  index: async (page: number) => (await api.get<Page<Order>>("/orders", { params: { page } })).data,
  fee: async () =>
    (await api.get<ApiResponse<{ delivery_fee: number }>>("/health")).data.data.delivery_fee,
  checkout: async (delivery_address: string) => {
    await api.post("/orders", { delivery_address });
  },
  update: async ({ id, status }: { id: string; status: OrderStatus }) =>
    (await api.patch<ApiResponse<Order>>("/orders/" + id + "/status", { status })).data.message,
  invoice: async (id: string) =>
    (await api.get<ApiResponse<Invoice>>("/orders/" + id + "/invoice")).data.data,
  confirm: async (id: string) => {
    await api.post("/orders/" + id + "/payment-confirmations");
  },
};
