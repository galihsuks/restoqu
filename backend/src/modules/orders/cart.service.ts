import type { ClientSession } from "mongoose";
import { z } from "zod";
import { Product } from "../catalog/catalog.model.js";
import { CartItem } from "./order.model.js";
import { AppError, found } from "../../constants/responses.js";
import { id } from "../../utils/pagination.js";
import { serialize, write } from "../../database/write.js";

export const cartInput = z.object({
    items: z.array(z.object({ product_id: id, qty: z.number().int().min(1).max(999) })).max(100),
});
type Items = z.infer<typeof cartInput>["items"];

export async function cart(
    user: string,
    items?: Items,
    session: ClientSession | null = null,
    checkingOut = false,
) {
    const rows =
        items ??
        (await CartItem.find({ user }).session(session)).map((i) => ({
            product_id: String(i.product_id),
            qty: i.qty,
        }));
    const ids = rows.map((i) => i.product_id.toLowerCase());
    if (new Set(ids).size !== rows.length) throw new AppError("BAD_REQUEST");
    const products = await Product.find({ _id: { $in: ids } })
        .session(session)
        .populate<{ category: { name: string } | null }>("category");
    if (checkingOut && products.length !== rows.length) throw new AppError("CONFLICT");
    const byId = new Map(products.map((p) => [String(p._id), p]));
    return rows
        .filter((i) => items || byId.has(i.product_id))
        .map((i) => {
            const p = found(byId.get(i.product_id.toLowerCase()));
            if ((items || checkingOut) && i.qty > p.stock) throw new AppError("INSUFFICIENT_STOCK");
            return {
                stock: p.stock,
                product_id: p._id,
                name: p.name,
                price: p.price,
                qty: i.qty,
                image_url: p.image_url,
                product_category: p.category?.name ?? "",
            };
        });
}

export function replaceCart(user: string, items: Items) {
    return serialize(user, async () => {
        const data = await cart(user, items);
        await write(async (session) => {
            if (data.length)
                await CartItem.bulkWrite(
                    data.map(({ product_id, name, price, qty, image_url }) => ({
                        updateOne: {
                            filter: { user, product_id },
                            update: { $set: { product_id, name, price, qty, image_url, user } },
                            upsert: true,
                        },
                    })),
                    { session: session ?? undefined },
                );
            await CartItem.deleteMany({
                user,
                product_id: { $nin: data.map((i) => i.product_id) },
            }).session(session);
        });
        return { data };
    });
}
