import mongoose from "mongoose";
import { Category, Tag } from "../modules/catalog/catalog.model.js";
import { logger } from "../modules/log/logger.js";
import { connect } from "./connect.js";

const categoryImages = {
    "Makanan Berat":
        "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=2072&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    "Minuman":
        "https://images.unsplash.com/photo-1551024709-8f23befc6f87?q=80&w=2157&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    "Camilan":
        "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    "Dessert":
        "https://images.unsplash.com/photo-1476887334197-56adbf254e1a?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    "Makanan Sehat":
        "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
};
const tags = [
    "Pedas",
    "Manis",
    "Vegan",
    "Favorit",
    "Spesial",
    "Rekomendasi Chef",
    "Best Seller",
    "Sehat",
    "Dingin",
    "Hangat",
];

async function seed(collection: typeof Category, names: string[]) {
    await collection.init();
    let inserted = 0;
    for (const name of names) {
        const result = await collection.updateOne(
            { name },
            { $setOnInsert: { name, createdAt: new Date(), updatedAt: new Date() } },
            { upsert: true, timestamps: false, collation: { locale: "en", strength: 2 } },
        );
        inserted += result.upsertedCount;
    }
    logger.info(
        { module: "catalog" },
        "Inserted " + inserted + " records into " + collection.collection.name + ".",
    );
}
try {
    await connect();
    await seed(Category, Object.keys(categoryImages));

    let updated = 0;
    for (const [name, image_url] of Object.entries(categoryImages)) {
        const result = await Category.updateOne(
            { name, image_url: { $in: [null, ""] } },
            { $set: { image_url } },
            { collation: { locale: "en", strength: 2 } },
        );
        updated += result.modifiedCount;
    }
    logger.info({ module: "catalog" }, `Added images to ${updated} categories.`);

    await seed(Tag, tags);
} catch (error) {
    logger.error(
        { module: "catalog", reason: error instanceof Error ? error.name : "Unknown" },
        "Catalog import failed.",
    );
    console.error("Could not import catalog. Check your database settings and permissions.");
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
