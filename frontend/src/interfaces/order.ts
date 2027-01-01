import type { OrderStatus } from "@/constants/orderStatus";
import type { User } from "./auth";
import type { Address } from "./address";

export interface Order {
  _id: string;
  order_number: number;
  status: OrderStatus;
  payment_submitted_at?: string | null;
  createdAt: string;
  user: User;
  delivery_address: Omit<Address, "_id">;
  order_items: { name: string; price: number; qty: number }[];
  delivery_fee?: number | null;
  total_payment: number;
}
export interface Invoice {
  order: Pick<Order, "_id" | "order_number" | "status" | "payment_submitted_at" | "order_items">;
  createdAt: string;
  delivery_address: Order["delivery_address"];
  delivery_fee?: number | null;
  sub_total?: number;
  total: number;
  payment_status: "paid" | "waiting_payment";
}
