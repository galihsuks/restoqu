import { z } from "zod";
import { route } from "../../utils/route.js";
import { id, paging, text } from "../../utils/pagination.js";
import { found } from "../../constants/responses.js";
import { Address, statuses } from "./order.model.js";
import { cart, cartInput, replaceCart } from "./cart.service.js";
import { checkout, confirm, detail, invoice, orders, updateStatus } from "./order.service.js";

const empty = z.object({});
const address = z.object({
    nama: text,
    provinsi: text,
    kabupaten: text,
    kecamatan: text,
    kelurahan: text,
    detail: z.string().trim().min(1).max(1000),
});
const addresses = "/delivery-addresses";
route(
    "get",
    addresses,
    "user",
    "ADDRESS_RETRIEVED",
    empty,
    async (_, c) => ({ data: await Address.find({ user: c.user.id }).sort("-createdAt") }),
    { output: address.array() },
);
route("post", addresses, "user", "ADDRESS_CREATED", address, async (body, c) => ({
    data: await Address.create({ ...body, user: c.user.id }),
}));
route(
    "patch",
    addresses + "/:id",
    "user",
    "ADDRESS_UPDATED",
    address.partial(),
    async (body, c) => ({
        data: found(
            await Address.findOneAndUpdate({ user: c.user.id, _id: c.id }, body, { new: true }),
        ),
    }),
);
route("delete", addresses + "/:id", "user", "ADDRESS_DELETED", empty, async (_, c) => ({
    data: found(await Address.findOneAndDelete({ user: c.user.id, _id: c.id })),
}));

route("get", "/cart", "signed", "CART_RETRIEVED", empty, async (_, c) => ({
    data: await cart(c.user.id),
}));
route("put", "/cart", "user", "CART_UPDATED", cartInput, (body, c) =>
    replaceCart(c.user.id, body.items),
);
route("get", "/orders", "signed", "ORDERS_RETRIEVED", paging, (q, c) => orders(c.user, q), {
    paged: true,
});
route("get", "/orders/:id", "signed", "ORDER_RETRIEVED", empty, (_, c) => detail(c.user, c.id));
route("post", "/orders", "user", "ORDER_CREATED", z.object({ delivery_address: id }), (body, c) =>
    checkout(c.user.id, body.delivery_address),
);
route("get", "/orders/:id/invoice", "signed", "INVOICE_RETRIEVED", empty, (_, c) =>
    invoice(c.user, c.id),
);
route(
    "post",
    "/orders/:id/payment-confirmations",
    "user",
    "PAYMENT_SUBMITTED",
    empty,
    (_, c) => confirm(c.user.id, c.id),
    { description: "Notify the shop. Only staff can mark an invoice as paid." },
);
route(
    "patch",
    "/orders/:id/status",
    "admin",
    "ORDER_STATUS_UPDATED",
    z.object({ status: z.enum([statuses[1], statuses[2], statuses[3]]) }),
    (body, c) => updateStatus(c.id, body.status),
    { description: "Advance one step. Processing verifies payment." },
);
