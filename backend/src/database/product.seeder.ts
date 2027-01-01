import mongoose from "mongoose";
import { Category, Product, Tag } from "../modules/catalog/catalog.model.js";
import { nextProductCode } from "../modules/catalog/productCode.js";
import { productInput } from "../modules/catalog/catalog.service.js";
import { logger } from "../modules/log/logger.js";
import { connect } from "./connect.js";
import { products } from "./product.data.js";

const initialStock = 20;
const collation = { locale: "en", strength: 2 };

async function resolveLabels(collection: typeof Category, names: string[]) {
    const ids = new Map<string, mongoose.Types.ObjectId>();
    const missing: string[] = [];
    for (const name of new Set(names)) {
        const item = await collection.findOne({ name }).collation(collation).select("_id");
        if (item) ids.set(name, item._id);
        else missing.push(name);
    }
    if (missing.length) {
        console.error("Missing " + collection.collection.name + ": " + missing.join(", "));
        throw new Error("Missing catalog entries");
    }
    return ids;
}

async function seedProducts() {
    const [categories, tags] = await Promise.all([
        resolveLabels(
            Category,
            products.map((item) => item.category),
        ),
        resolveLabels(
            Tag,
            products.flatMap((item) => item.tags),
        ),
    ]);
    const rows = products.map((item) => {
        const { name, description, price, image_url } = productInput.parse(item);
        return {
            name,
            stock: initialStock,
            description,
            price,
            image_url,
            category: categories.get(item.category),
            tags: item.tags.map((tag) => tags.get(tag)),
        };
    });

    await Product.init();
    await Product.updateMany(
        { name: { $in: rows.map((row) => row.name) }, stock: { $exists: false } },
        { $set: { stock: initialStock } },
        { collation, timestamps: false },
    );
    const missingCode = { $or: [{ code: null }, { code: "" }] };
    let backfilled = 0;
    for await (const item of Product.find(missingCode).select("_id").sort({ _id: 1 }).cursor()) {
        const result = await Product.updateOne(
            { _id: item._id, ...missingCode },
            { $set: { code: await nextProductCode() } },
            { timestamps: false },
        );
        backfilled += result.modifiedCount;
    }
    logger.info({ module: "products" }, "Assigned codes to " + backfilled + " existing products.");

    let inserted = 0;
    for (const row of rows) {
        if (row.name === "Iced Palm Sugar Latte") {
            await Product.updateOne(
                {
                    name: row.name,
                    image_url:
                        "https://images.unsplash.com/photo-1461023058943-48dbf94545d7?auto=format&fit=crop&w=1000&q=80",
                },
                { $set: { image_url: row.image_url } },
                { collation },
            );
        }
        if (await Product.exists({ name: row.name }).collation(collation)) continue;
        const code = await nextProductCode();
        const now = new Date();
        const result = await Product.updateOne(
            { name: row.name },
            { $setOnInsert: { ...row, code, createdAt: now, updatedAt: now } },
            { upsert: true, timestamps: false, collation },
        );
        inserted += result.upsertedCount;
    }
    logger.info(
        { module: "products" },
        `Inserted ${inserted} products. Skipped ${rows.length - inserted} existing products.`,
    );
}

try {
    await connect();
    await seedProducts();
} catch (error) {
    logger.error(
        { module: "products", reason: error instanceof Error ? error.name : "Unknown" },
        "Product import failed.",
    );
    console.error("Check database settings and run npm run seed:catalog before seeding products.");
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
