import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import swagger from "swagger-ui-express";
import { z } from "zod";
import mongoose from "mongoose";
import { env } from "./config/env.js";
import { AppError } from "./constants/responses.js";
import { trace, errors } from "./middlewares/http.js";
import { api, document, route } from "./utils/route.js";
import { logQuery, readLogs, deleteLogQuery, deleteLogFile } from "./modules/log/logger.js";
import "./modules/auth/auth.routes.js";
import "./modules/catalog/catalog.routes.js";
import "./modules/orders/order.routes.js";
import "./modules/region/region.routes.js";

export const app = express();
app.disable("x-powered-by");
app.use(trace);
app.use(cors({ origin: env.FRONTEND_URL, credentials: true, exposedHeaders: ["X-Request-Id"] }));
app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (
        req.method !== "GET" &&
        req.get("origin") &&
        req.get("origin") !== env.FRONTEND_URL &&
        req.get("origin") !== req.protocol + "://" + req.get("host")
    )
        throw new AppError("FORBIDDEN");
    next();
});
app.use(express.json({ limit: "256kb" }));
app.use(cookieParser());
app.use(
    "/image/categories",
    express.static("public/images/categories", { index: false, redirect: false }),
);
app.use("/image", express.static("public/images/products", { index: false, redirect: false }));
route("get", "/logs", "admin", "LOGS_RETRIEVED", logQuery, readLogs, {
    paged: true,
    description: "Filter one local day in " + env.TIMEZONE + ". Times use HH:mm:ss.",
    output: z.array(
        z.object({
            timestamp: z.string(),
            level: z.string(),
            message: z.string(),
            request_id: z.string().optional(),
        }),
    ),
});
route("delete", "/logs", "admin", "LOG_FILE_DELETED", deleteLogQuery, deleteLogFile, {
    description: "Permanently delete the entire daily log file for the specified server date.",
    output: z.object({ date: z.iso.date() }),
});
route("get", "/health", "public", "HEALTH_CHECKED", z.object({}), async () => {
    if (mongoose.connection.readyState !== 1) throw new AppError("UNAVAILABLE");
    return { data: { ready: true, delivery_fee: env.DELIVERY_FEE } };
});
app.use("/api/v1", api);
if (env.SWAGGER_ENABLED) {
    const spec = document();
    app.get("/api/docs.json", (_req, res) => {
        res.json(spec);
    });
    app.use("/api/docs", swagger.serve, swagger.setup(spec));
}
app.use(() => {
    throw new AppError("NOT_FOUND");
});
app.use(errors);
