import { model, Schema } from "mongoose";
const Sequence = model("ApiSequence", new Schema({ _id: String, value: Number }));

// Start above existing mongoose-sequence values on the first allocation.
export async function nextNumber(key: string, current: () => Promise<number>) {
    if (!(await Sequence.exists({ _id: key }))) {
        await Sequence.updateOne(
            { _id: key },
            { $max: { value: await current() } },
            { upsert: true },
        );
    }
    const row = await Sequence.findByIdAndUpdate(
        key,
        { $inc: { value: 1 } },
        { new: true },
    ).orFail();
    return row.value!;
}
