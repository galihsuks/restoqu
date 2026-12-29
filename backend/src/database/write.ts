import mongoose, { type ClientSession } from "mongoose";

// Serialize cart mutations per customer, including on standalone development databases.
const pending = new Map<string, Promise<unknown>>();
export async function serialize<T>(key: string, task: () => Promise<T>) {
    const prior = pending.get(key) ?? Promise.resolve();
    const current = prior.catch(() => undefined).then(task);
    pending.set(key, current);
    try {
        return await current;
    } finally {
        if (pending.get(key) === current) pending.delete(key);
    }
}

let transactional: boolean | undefined;
export async function write<T>(task: (session: ClientSession | null) => Promise<T>): Promise<T> {
    if (transactional === undefined) {
        const hello = await mongoose.connection.db!.admin().command({ hello: 1 });
        transactional = Boolean(hello.setName || hello.msg === "isdbgrid");
    }
    return transactional ? mongoose.connection.transaction(task) : task(null);
}
