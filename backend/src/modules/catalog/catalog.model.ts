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
export const Product = model(
    "Product",
    new Schema(
        {
            name: { type: String, required: true },
            description: String,
            price: { type: Number, required: true },
            image_url: String,
            category: { type: Schema.Types.ObjectId, ref: "Category" },
            tags: [{ type: Schema.Types.ObjectId, ref: "Tag" }],
        },
        { timestamps: true },
    ),
);
