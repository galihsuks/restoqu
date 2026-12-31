export const statusArr = ["waiting_payment", "processing", "in_delivery", "delivered"] as const;

export type OrderStatus = (typeof statusArr)[number];

export const generateColorStatus = (status: OrderStatus) =>
  ({
    waiting_payment: "bg-sky-300 text-sky-900",
    processing: "bg-amber-300 text-amber-900",
    in_delivery: "bg-orange-300 text-orange-900",
    delivered: "bg-green-300 text-green-900",
  })[status];
