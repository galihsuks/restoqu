import { randomUUID } from "node:crypto";
import { writeFile, unlink } from "node:fs/promises";
import { logger } from "../log/logger.js";
import { z } from "zod";
import { nextProductCode } from "./productCode.js";
import { Product, Tag, Category, productCodePattern } from "./catalog.model.js";
import { AppError, found } from "../../constants/responses.js";
import { paging, keywords, offset, pagination, search, text } from "../../utils/pagination.js";

const labels = z.union([text, z.array(text).max(30)]);
const names = (value: string | string[]) => [...new Set(Array.isArray(value) ? value : [value])];
export const imageLinkSchema = z
    .string()
    .trim()
    .max(4096)
    .refine((value) => {
        if (!/^https?:\/\/[^\s\\]+$/i.test(value)) return false;
        try {
            const url = new URL(value);
            return !!url.hostname && !url.username && !url.password;
        } catch {
            return false;
        }
    }, "Enter an HTTP or HTTPS image URL without credentials.");

export const productInput = z.object({
    code: z.string().trim().toUpperCase().regex(productCodePattern).optional(),
    name: text.min(3),
    image_url: imageLinkSchema.optional(),
    stock: z.coerce.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).optional(),
    price: z.coerce.number().int().min(0).max(1e10),
    clear_tags: z.enum(["true", "false"]).optional(),
    description: z.string().max(1000).optional(),
    category: text,
    tags: labels.optional(),
});
export const productQuery = paging.extend({
    keywords,
    category: text.optional(),
    tags: labels.optional(),
    sort_by: z.enum(["created_at", "name", "price"]).default("created_at"),
});

async function label(collection: typeof Category, name: string) {
    const item = await collection.findOne({ name }).collation({ locale: "en", strength: 2 });
    return item?._id;
}

export async function listProducts(q: z.infer<typeof productQuery>) {
    const category = q.category ? await label(Category, q.category) : undefined;
    if (q.category && !category) return { data: [], pagination: pagination(q, 0) };
    const filter = {
        ...(q.keywords && { $or: [{ name: search(q.keywords) }, { code: search(q.keywords) }] }),
        ...(category && { category }),
        ...(q.tags && {
            tags: { $in: (await Tag.find({ name: { $in: names(q.tags) } })).map((t) => t._id) },
        }),
    };
    const field = q.sort_by === "created_at" ? "createdAt" : q.sort_by;
    const [data, count] = await Promise.all([
        Product.find(filter)
            .sort({ [field]: q.sort_order, _id: q.sort_order })
            .skip(offset(q))
            .limit(q.page_size)
            .populate("category tags"),
        Product.countDocuments(filter),
    ]);
    return { data, pagination: pagination(q, count) };
}

export async function detail(id: string) {
    const product = found(await Product.findById(id).populate("category tags"));
    const products = await Product.find({ _id: { $ne: id }, category: product.category })
        .limit(5)
        .populate("category tags");
    return { data: { product, products } };
}

async function saveImage(
    file: Express.Multer.File,
    folder: "products" | "categories" = "products",
) {
    const b = file.buffer;
    const ext =
        b.subarray(0, 3).toString("hex") === "ffd8ff"
            ? "jpg"
            : b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
              ? "png"
              : b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP"
                ? "webp"
                : "";
    if (!ext) throw new AppError("INVALID_IMAGE");
    const name = randomUUID() + "." + ext;
    await writeFile("public/images/" + folder + "/" + name, b, { flag: "wx" });
    return name;
}

export async function saveProduct(
    input: Partial<z.infer<typeof productInput>>,
    id: string,
    file?: Express.Multer.File,
) {
    const product = id ? found(await Product.findById(id)) : new Product();
    const { category, tags, clear_tags, image_url, ...fields } = input;
    if (file && image_url) throw new AppError("BAD_REQUEST");
    product.set(fields);
    if (!product.code) product.code = await nextProductCode();
    if (category) product.set("category", found(await label(Category, category)));
    if (clear_tags === "true") product.set("tags", []);
    else if (tags) {
        const ids = await Promise.all(
            names(tags).map(async (name) => found(await label(Tag, name))),
        );
        product.set("tags", ids);
    }
    const image = file && (await saveImage(file));
    if (image || image_url) product.image_url = image ?? image_url;
    try {
        return { data: await product.save() };
    } catch (error) {
        if (image) await unlink("public/images/products/" + image).catch(() => undefined);
        if (error instanceof Error && "code" in error && error.code === 11000) {
            throw new AppError("PRODUCT_CODE_TAKEN");
        }
        throw error;
    }
}

export async function removeCategoryImage(image?: string) {
    if (!image || !/^categories\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(image)) return;
    try {
        await unlink("public/images/" + image);
    } catch (error) {
        logger.warn(
            { module: "catalog", reason: error instanceof Error ? error.name : "Unknown" },
            "Could not remove category image.",
        );
    }
}

export async function saveCategory(
    name: string,
    id: string,
    file?: Express.Multer.File,
    url?: string,
) {
    if (file && url) throw new AppError("BAD_REQUEST");
    const previous = id ? found(await Category.findById(id)) : null;
    const upload = file ? "categories/" + (await saveImage(file, "categories")) : undefined;
    const image = upload ?? url;
    try {
        if (!previous) return { data: await Category.create({ name, image_url: image }) };
        // Do not overwrite an image replaced by another request during the upload.
        const filter = image ? { _id: id, image_url: previous.image_url ?? null } : { _id: id };
        const data = await Category.findOneAndUpdate(
            filter,
            image ? { name, image_url: image } : { name },
            { new: true },
        );
        if (!data) throw new AppError("CONFLICT");
        if (image) await removeCategoryImage(previous.image_url);
        return { data };
    } catch (error) {
        await removeCategoryImage(upload);
        throw error;
    }
}
