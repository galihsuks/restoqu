import multer from "multer";
import { z } from "zod";
import { route } from "../../utils/route.js";
import { AppError, found } from "../../constants/responses.js";
import { text, keywords, search, offset, pagination, paging } from "../../utils/pagination.js";
import { Category, Tag, Product } from "./catalog.model.js";
import {
    detail,
    listProducts,
    productInput,
    productQuery,
    saveProduct,
} from "./catalog.service.js";

const upload = multer({ limits: { fileSize: 5 * 1024 * 1024, fields: 40 } }).single("image");
const empty = z.object({});
const named = z.object({ name: text });
const product = z.object({
    _id: z.string(),
    name: text,
    price: z.number(),
    image_url: z.string().optional(),
    category: named.nullable().optional(),
    tags: z.array(named),
});
route("get", "/products", "public", "PRODUCT_RETRIEVED", productQuery, listProducts, {
    paged: true,
    output: product.array(),
});
route("get", "/products/:id", "public", "PRODUCT_RETRIEVED", empty, (_, c) => detail(c.id), {
    output: z.object({ product, products: product.array() }),
});
route(
    "post",
    "/products",
    "admin",
    "PRODUCT_CREATED",
    productInput,
    (body, c) => saveProduct(body, "", c.file),
    { upload },
);
route(
    "patch",
    "/products/:id",
    "admin",
    "PRODUCT_UPDATED",
    productInput.partial(),
    (body, c) => saveProduct(body, c.id, c.file),
    { upload },
);
route("delete", "/products/:id", "admin", "PRODUCT_DELETED", empty, async (_, c) => ({
    data: found(await Product.findByIdAndDelete(c.id)),
}));

for (const [path, collection, prefix, field] of [
    ["/categories", Category, "CATEGORY", "category"],
    ["/tags", Tag, "TAG", "tags"],
] as const) {
    route(
        "get",
        path,
        "public",
        `${prefix}_RETRIEVED`,
        paging.extend({ keywords }),
        async (q) => {
            const filter = { name: search(q.keywords) };
            const data = await collection
                .find(filter)
                .sort({ name: q.sort_order })
                .skip(offset(q))
                .limit(q.page_size);
            return { data, pagination: pagination(q, await collection.countDocuments(filter)) };
        },
        { paged: true, output: named.array() },
    );
    route("post", path, "admin", `${prefix}_CREATED`, named, async (body) => ({
        data: await collection.create(body),
    }));
    route("patch", path + "/:id", "admin", `${prefix}_UPDATED`, named, async (body, c) => ({
        data: found(await collection.findByIdAndUpdate(c.id, body, { new: true })),
    }));
    route("delete", path + "/:id", "admin", `${prefix}_DELETED`, empty, async (_, c) => {
        if (await Product.exists({ [field]: c.id })) throw new AppError("CONFLICT");
        return { data: found(await collection.findByIdAndDelete(c.id)) };
    });
}
