import "dotenv/config";
import mongoose from "mongoose";

export async function connect() {
    const { MONGODB_URI, DB_HOST, DB_USER, DB_PASS, DB_NAME, DB_PORT } = process.env;
    const credentials = DB_USER
        ? encodeURIComponent(DB_USER) + ":" + encodeURIComponent(DB_PASS ?? "") + "@"
        : "";
    if (!MONGODB_URI && (!DB_HOST || !DB_NAME))
        throw new Error("Set MONGODB_URI before connecting.");
    await mongoose.connect(
        MONGODB_URI ||
            `mongodb://${credentials}${DB_HOST}:${DB_PORT || 27017}/${DB_NAME}?authSource=admin`,
    );
}
