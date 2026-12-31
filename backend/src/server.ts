import mongoose from "mongoose";
import { mkdir } from "node:fs/promises";
import { app } from "./app.js";
import { connect } from "./database/connect.js";
import { env, secret } from "./config/env.js";
import { logger } from "./modules/log/logger.js";

try {
    secret();
    await mkdir("public/images/products", { recursive: true });
    await mkdir("public/images/categories", { recursive: true });
    await connect();
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
    const server = app.listen(env.PORT, () =>
        logger.info({ module: "server" }, "Restoqu is ready."),
    );
    server.on("error", () => {
        logger.error({ module: "server" }, "Could not start the HTTP listener.");
        void mongoose.disconnect();
        process.exitCode = 1;
    });
    for (const signal of ["SIGINT", "SIGTERM"]) {
        process.once(signal, () =>
            server.close(() => {
                void mongoose.disconnect();
            }),
        );
    }
} catch (error) {
    logger.error(
        { module: "server", reason: error instanceof Error ? error.name : "Unknown" },
        "Startup failed.",
    );
    console.error("Check SECRET_KEY, the MongoDB connection and existing unique index values.");
    await mongoose.disconnect();
    process.exitCode = 1;
}
