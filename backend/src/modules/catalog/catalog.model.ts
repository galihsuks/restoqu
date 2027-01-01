import { model, Schema } from "mongoose";

const named = (withImage = false) =>
    new Schema<{ name: string; image_url?: string }>(
        {
            name: { type: String, required: true, unique: true },
            ...(withImage ? { image_url: String } : {}),
        },
        { timestamps: true },
    );
export const Category = model("Category", named(true));
export const Tag = model("Tag", named());
// The sparse index allows legacy products to coexist until the product seeder backfills them.
export const productCodePattern = /^PRD-[0-9]{5,12}$/;
export const Product = model(
    "Product",
    new Schema(
        {
            name: { type: String, required: true },
            code: {
                type: String,
                required: true,
                unique: true,
                sparse: true,
                trim: true,
                uppercase: true,
                match: productCodePattern,
            },
            stock: {
                type: Number,
                required: true,
                default: 0,
                min: 0,
                validate: Number.isSafeInteger,
            },
            description: String,
            price: { type: Number, required: true },
            image_url: String,
            category: { type: Schema.Types.ObjectId, ref: "Category" },
            tags: [{ type: Schema.Types.ObjectId, ref: "Tag" }],
        },
        { timestamps: true },
    ),
);
