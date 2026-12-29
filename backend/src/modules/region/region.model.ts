import { model, Schema } from "mongoose";

function region(name: string, collection: string) {
    return model(
        name,
        new Schema({
            code: { type: String, unique: true, required: true },
            name: { type: String, required: true },
            parent: { type: String, index: true },
            postal_code: String,
        }),
        collection,
    );
}
export const Province = region("Province", "provinces");
export const Regency = region("Regency", "regencies");
export const District = region("District", "districts");
export const Village = region("Village", "villages");
