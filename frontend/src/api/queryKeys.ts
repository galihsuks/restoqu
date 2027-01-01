import type { LogQuery } from "@/interfaces/log";
import type { ProductListQuery } from "@/interfaces/product";

export const queryKeys = {
  products: ["products"],
  list: (params: ProductListQuery) => ["products", "list", params],
  product: (id: string) => ["products", "detail", id],
  cart: ["cart"],
  addresses: ["addresses"],
  fee: ["deliveryFee"],
  logs: ["logs"],
  logList: (params: LogQuery) => ["logs", params],
  orders: ["orders"],
  orderList: (page: number) => ["orders", "list", page],
  invoice: (id: string) => ["orders", "invoice", id],
  region: (level: string, code: string) => ["region", level, code],
  labels: (path: string) => ["labels", path],
} as const;
