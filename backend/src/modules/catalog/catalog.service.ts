import { randomUUID } from "node:crypto";
import { writeFile, unlink } from "node:fs/promises";
import { z } from "zod";
import { Product, Tag, Category } from "./catalog.model.js";
import { AppError, found } from "../../constants/responses.js";
import { paging, keywords, offset, pagination, search, text } from "../../utils/pagination.js";

const labels = z.union([text, z.array(text).max(30)]);
const names = (value: string | string[]) => [...new Set(Array.isArray(value) ? value : [value])];
export const productInput = z.object({
    name: text.min(3),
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
        name: search(q.keywords),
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

async function saveImage(file: Express.Multer.File) {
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
    await writeFile("public/images/products/" + name, b, { flag: "wx" });
    return name;
}

export async function saveProduct(
    input: Partial<z.infer<typeof productInput>>,
    id: string,
    file?: Express.Multer.File,
) {
    const product = id ? found(await Product.findById(id)) : new Product();
    const { category, tags, clear_tags, ...fields } = input;
    product.set(fields);
    if (category) product.set("category", found(await label(Category, category)));
    if (clear_tags === "true") product.set("tags", []);
    else if (tags) {
        const ids = await Promise.all(
            names(tags).map(async (name) => found(await label(Tag, name))),
        );
        product.set("tags", ids);
    }
    const image = file && (await saveImage(file));
    if (image) product.image_url = image;
    try {
        return { data: await product.save() };
    } catch (error) {
        if (image) await unlink("public/images/products/" + image).catch(() => undefined);
        throw error;
    }
}
