import { Product } from "../catalog/catalog.model.js";
import { Types } from "mongoose";
import { Address, CartItem, Order, OrderItem, Invoice, statuses } from "./order.model.js";
import { cart } from "./cart.service.js";
import { serialize, write } from "../../database/write.js";
import { nextNumber } from "../../database/sequence.js";
import { env } from "../../config/env.js";
import { AppError, found } from "../../constants/responses.js";
import { offset, pagination, type Page } from "../../utils/pagination.js";

type Actor = { id: string; role: string };
const scope = (actor: Actor) => (actor.role === "admin" ? {} : { user: actor.id });
const customer = "_id email full_name customer_id";
const delivery_fee = env.DELIVERY_FEE;

export function checkout(user: string, address: string) {
    return serialize(user, async () => {
        return write(async (session) => {
            const delivery_address = found(
                await Address.findOne({ user, _id: address })
                    .session(session)
                    .select("-_id -user")
                    .lean(),
            );
            const items = await cart(user, undefined, session, true);
            if (!items.length) throw new AppError("CART_EMPTY");
            const order_number = await nextNumber(
                "order_number",
                async () => (await Order.findOne().sort("-order_number"))?.order_number ?? 0,
            );
            const order = new Types.ObjectId();
            const lines = items.map(({ product_id, name, price, qty }) => ({
                _id: new Types.ObjectId(),
                order,
                product: product_id,
                name,
                price,
                qty,
            }));
            const sub_total = lines.reduce((sum, i) => sum + i.price * i.qty, 0);
            const common = { user, delivery_address, delivery_fee };
            const reserved: typeof lines = [];
            try {
                // Check and decrement together so concurrent checkouts cannot oversell.
                for (const line of lines) {
                    const result = await Product.updateOne(
                        { _id: line.product, stock: { $gte: line.qty } },
                        { $inc: { stock: -line.qty } },
                        { session: session ?? undefined, timestamps: false },
                    );
                    if (!result.modifiedCount) throw new AppError("INSUFFICIENT_STOCK");
                    reserved.push(line);
                }
                await OrderItem.insertMany(lines, { session: session ?? undefined });
                const data = await new Order({
                    ...common,
                    _id: order,
                    order_number,
                    order_items: lines.map((i) => i._id),
                }).save({ session });
                await new Invoice({
                    ...common,
                    order,
                    sub_total,
                    total: sub_total + delivery_fee,
                }).save({ session });
                await CartItem.deleteMany({ user }).session(session);
                return { data };
            } catch (error) {
                if (!session)
                    await Promise.all([
                        ...reserved.map((line) =>
                            Product.updateOne(
                                { _id: line.product },
                                { $inc: { stock: line.qty } },
                                { timestamps: false },
                            ),
                        ),
                        OrderItem.deleteMany({ order }),
                        Order.deleteOne({ _id: order }),
                        Invoice.deleteOne({ order }),
                    ]);
                throw error;
            }
        });
    });
}

type Line = { price: number; qty: number };
function withTotals<T extends { order_items: Line[]; delivery_fee?: number | null }>(order: T) {
    return {
        ...order,
        items_count: order.order_items.reduce((n, i) => n + i.qty, 0),
        total_payment: order.order_items.reduce(
            (n, i) => n + i.qty * i.price,
            order.delivery_fee ?? 0,
        ),
    };
}

export async function orders(actor: Actor, q: Page) {
    const filter = scope(actor);
    const rows = await Order.find(filter)
        .populate("user", customer)
        .populate<{ order_items: Line[] }>("order_items")
        .sort({ createdAt: q.sort_order, _id: q.sort_order })
        .skip(offset(q))
        .limit(q.page_size)
        .lean();
    return {
        data: rows.map(withTotals),
        pagination: pagination(q, await Order.countDocuments(filter)),
    };
}

export async function detail(actor: Actor, id: string) {
    const row = found(
        await Order.findOne({ ...scope(actor), _id: id })
            .populate("user", customer)
            .populate<{ order_items: Line[] }>("order_items")
            .lean(),
    );
    return { data: withTotals(row) };
}

export async function invoice(actor: Actor, order: string) {
    const data = found(
        await Invoice.findOne({ ...scope(actor), order })
            .populate("user", customer)
            .populate({ path: "order", populate: { path: "order_items" } }),
    );
    return { data };
}

export async function confirm(user: string, id: string) {
    const data = found(
        await Order.findOneAndUpdate(
            { _id: id, user, status: statuses[0] },
            { payment_submitted_at: new Date() },
            { new: true },
        ),
    );
    return { data };
}

export function updateStatus(id: string, status: (typeof statuses)[number]) {
    return serialize(id, () =>
        write(async (session) => {
            const previous = statuses[statuses.indexOf(status) - 1];
            if (!previous) throw new AppError("CONFLICT");
            const data = await Order.findOneAndUpdate(
                { _id: id, status: previous },
                { status },
                { new: true, session },
            );
            if (!data) throw new AppError("CONFLICT");
            if (status === "processing") {
                try {
                    found(
                        await Invoice.findOneAndUpdate(
                            { order: id },
                            { payment_status: "paid" },
                            { session },
                        ),
                    );
                } catch (error) {
                    if (!session) await Order.updateOne({ _id: id, status }, { status: previous });
                    throw error;
                }
            }
            return { data };
        }),
    );
}
