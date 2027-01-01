import { nextProductCode } from "./productCode.js";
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
    imageLinkSchema,
    productQuery,
    saveProduct,
    saveCategory,
    removeCategoryImage,
} from "./catalog.service.js";

const upload = multer({ limits: { fileSize: 5 * 1024 * 1024, fields: 40 } }).single("image");
const empty = z.object({});
const named = z.object({ name: text });
const product = z.object({
    _id: z.string(),
    code: z.string().optional(),
    name: text,
    stock: z.number().int().nonnegative(),
    price: z.number(),
    image_url: z.string().optional(),
    category: named.nullable().optional(),
    tags: z.array(named),
});
route("get", "/products", "public", "PRODUCT_RETRIEVED", productQuery, listProducts, {
    paged: true,
    output: product.array(),
});
route(
    "post",
    "/products/next-code",
    "admin",
    "PRODUCT_CODE_GENERATED",
    empty,
    async () => ({ data: { code: await nextProductCode() } }),
    { output: z.object({ code: z.string() }) },
);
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
    const isCategory = path === "/categories";
    const output = named.extend({
        _id: z.string(),
        ...(isCategory ? { image_url: z.string().optional() } : {}),
    });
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
        { paged: true, output: output.array() },
    );
    if (isCategory) {
        const input = named.extend({ image_url: imageLinkSchema.optional() });
        const options = { output, upload };
        route(
            "post",
            path,
            "admin",
            "CATEGORY_CREATED",
            input,
            (body, c) => saveCategory(body.name, "", c.file, body.image_url),
            options,
        );
        route(
            "patch",
            path + "/:id",
            "admin",
            "CATEGORY_UPDATED",
            input,
            (body, c) => saveCategory(body.name, c.id, c.file, body.image_url),
            options,
        );
    } else {
        route("post", path, "admin", "TAG_CREATED", named, async (body) => ({
            data: await Tag.create(body),
        }));
        route("patch", path + "/:id", "admin", "TAG_UPDATED", named, async (body, c) => ({
            data: found(await Tag.findByIdAndUpdate(c.id, body, { new: true })),
        }));
    }
    route("delete", path + "/:id", "admin", `${prefix}_DELETED`, empty, async (_, c) => {
        if (await Product.exists({ [field]: c.id })) throw new AppError("CONFLICT");
        const data = found(await collection.findByIdAndDelete(c.id));
        if (isCategory) await removeCategoryImage(data.image_url);
        return { data };
    });
}
