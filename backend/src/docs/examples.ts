import type { Code } from "../constants/responses.js";

const _id = "66a101bc62cd346900abc123";
const user = { _id, full_name: "Maya Putri", email: "maya@example.com", role: "user" };
const login = { email: user.email, password: "sample-password" };
const session = { user, token: "example-access-token" };
const named = { name: "Dessert" };
const product = {
    code: "PRD-00001",
    name: "Chocolate cake",
    price: 25000,
    stock: 20,
    category: named.name,
    tags: ["Favorit"],
};
const menu = { ...product, _id, category: named, tags: [{ name: "Favorit" }] };
const address = {
    nama: "Home",
    provinsi: "JAWA BARAT",
    kabupaten: "KOTA BANDUNG",
    kecamatan: "BANDUNG KULON",
    kelurahan: "GEMPOLSARI",
    detail: "Jl. Contoh 12",
};
const cart = [{ product_id: _id, qty: 2 }];
const items = [{ ...cart[0], name: product.name, price: product.price }];
const order = {
    _id,
    order_number: 12,
    status: "waiting_payment",
    delivery_fee: 15000,
    delivery_address: address,
};
const detail = { ...order, user, order_items: items, items_count: 2, total_payment: 65000 };
const customer = { _id, email: user.email, full_name: user.full_name };

export const bodies: Partial<Record<Code, unknown>> = {
    REGISTER_SUCCESS: { ...login, full_name: user.full_name },
    PROFILE_UPDATED: { full_name: user.full_name },
    LOGIN_SUCCESS: login,
    TAG_CREATED: named,
    TAG_UPDATED: named,
    CATEGORY_CREATED: named,
    CATEGORY_UPDATED: named,
    PRODUCT_CREATED: product,
    PRODUCT_UPDATED: product,
    ADDRESS_CREATED: address,
    ADDRESS_UPDATED: address,
    CART_UPDATED: { items: cart },
    ORDER_CREATED: { delivery_address: _id },
    ORDER_STATUS_UPDATED: { status: "processing" },
};

export const examples: Record<Code, unknown> = {
    VALIDATION_ERROR: null,
    BAD_REQUEST: null,
    UNAUTHORIZED: null,
    INVALID_CREDENTIALS: null,
    FORBIDDEN: null,
    NOT_FOUND: null,
    CONFLICT: null,
    PRODUCT_CODE_TAKEN: null,
    PRODUCT_CODE_GENERATED: { code: product.code },
    INVALID_IMAGE: null,
    INTERNAL_SERVER_ERROR: null,
    UNAVAILABLE: null,
    CART_EMPTY: null,
    INSUFFICIENT_STOCK: null,
    HEALTH_CHECKED: { ready: true, delivery_fee: 15000 },
    REGISTER_SUCCESS: customer,
    LOGIN_SUCCESS: session,
    SESSION_REFRESHED: session,
    PROFILE_UPDATED: user,
    PASSWORD_INCORRECT: null,
    EMAIL_TAKEN: null,
    PROFILE_RETRIEVED: user,
    LOGOUT_SUCCESS: null,
    CART_UPDATED: items.map((item) => ({ ...item, stock: product.stock })),
    CART_RETRIEVED: items.map((item) => ({ ...item, stock: product.stock })),
    ORDER_CREATED: order,
    ORDER_RETRIEVED: detail,
    ORDERS_RETRIEVED: [detail],
    ORDER_STATUS_UPDATED: { ...order, status: "processing" },
    PAYMENT_SUBMITTED: { ...order, payment_submitted_at: "2026-01-10T10:00:00Z" },
    INVOICE_RETRIEVED: {
        order: detail,
        user,
        sub_total: 50000,
        delivery_fee: 15000,
        total: 65000,
        payment_status: "waiting_payment",
    },
    REGIONS_RETRIEVED: [{ code: "32", name: "JAWA BARAT" }],
    LOG_FILE_DELETED: { date: "2026-12-31" },
    LOG_FILE_MISSING: null,
    LOGS_RETRIEVED: [
        { timestamp: "2026-01-10T10:00:00", level: "info", message: "Your order has been placed." },
    ],
    PRODUCT_CREATED: menu,
    PRODUCT_UPDATED: menu,
    PRODUCT_DELETED: menu,
    PRODUCT_RETRIEVED: [menu],
    CATEGORY_CREATED: named,
    CATEGORY_UPDATED: named,
    CATEGORY_DELETED: named,
    CATEGORY_RETRIEVED: [named],
    TAG_CREATED: named,
    TAG_UPDATED: named,
    TAG_DELETED: named,
    TAG_RETRIEVED: [named],
    ADDRESS_CREATED: address,
    ADDRESS_UPDATED: address,
    ADDRESS_DELETED: address,
    ADDRESS_RETRIEVED: [address],
};

export function sample(code: Code, path: string) {
    if (path === "/products/:id" && code === "PRODUCT_RETRIEVED")
        return { product: menu, products: [] };
    if (path === "/regions/regencies") return [{ code: "3273", name: address.kabupaten }];
    if (path === "/regions/districts") return [{ code: "3273010", name: address.kecamatan }];
    if (path === "/regions/villages") return [{ code: "3273010001", name: address.kelurahan }];
    return examples[code];
}
