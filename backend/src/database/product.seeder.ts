import mongoose from "mongoose";
import { Category, Product, Tag } from "../modules/catalog/catalog.model.js";
import { productInput } from "../modules/catalog/catalog.service.js";
import { logger } from "../modules/log/logger.js";
import { connect } from "./connect.js";
import { products } from "./product.data.js";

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
            description,
            price,
            image_url,
            category: categories.get(item.category),
            tags: item.tags.map((tag) => tags.get(tag)),
        };
    });

    await Product.init();
    let inserted = 0;
    for (const row of rows) {
        const now = new Date();
        const result = await Product.updateOne(
            { name: row.name },
            { $setOnInsert: { ...row, createdAt: now, updatedAt: now } },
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
