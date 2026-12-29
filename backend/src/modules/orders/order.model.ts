import { model, Schema } from "mongoose";
const ref = (name: string) => ({ type: Schema.Types.ObjectId, ref: name, required: true }) as const;
const user = ref("User");
const snapshot = {
    provinsi: String,
    kabupaten: String,
    kecamatan: String,
    kelurahan: String,
    detail: String,
    nama: String,
};
export const Address = model(
    "DeliveryAddress",
    new Schema({ ...snapshot, user }, { timestamps: true }),
);
const line = {
    name: String,
    qty: { type: Number, required: true },
    price: { type: Number, required: true },
} as const;
export const CartItem = model(
    "CartItem",
    new Schema({
        ...line,
        user,
        product_id: ref("Product"),
        image_url: String,
    }),
);
export const OrderItem = model(
    "OrderItem",
    new Schema({
        ...line,
        order: ref("Order"),
        product: ref("Product"),
    }),
);
export const statuses = ["waiting_payment", "processing", "in_delivery", "delivered"] as const;
export const Order = model(
    "Order",
    new Schema(
        {
            user,
            order_number: Number,
            delivery_fee: Number,
            delivery_address: snapshot,
            status: { type: String, enum: statuses, default: statuses[0], required: true },
            order_items: [ref("OrderItem")],
            payment_submitted_at: Date,
        },
        { timestamps: true },
    ),
);
export const Invoice = model(
    "Invoice",
    new Schema(
        {
            user,
            order: ref("Order"),
            delivery_fee: Number,
            delivery_address: snapshot,
            sub_total: Number,
            total: Number,
            payment_status: { type: String, default: "waiting_payment" },
        },
        { timestamps: true },
    ),
);
