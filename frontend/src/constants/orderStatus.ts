export const statusArr = ["waiting_payment", "processing", "in_delivery", "delivered"] as const;
export type OrderStatus = (typeof statusArr)[number];
export const statusNames: Record<OrderStatus, string> = {
  waiting_payment: "Awaiting payment",
  processing: "Processing",
  in_delivery: "Out for delivery",
  delivered: "Delivered",
};
