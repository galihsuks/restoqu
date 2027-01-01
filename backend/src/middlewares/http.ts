import { randomUUID } from "node:crypto";
import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { MulterError } from "multer";
import { logger } from "../modules/log/logger.js";
import { AppError, responses, type Code } from "../constants/responses.js";

export const trace: RequestHandler = (req, res, next) => {
    const request_id = randomUUID();
    const start = performance.now();
    res.setHeader("X-Request-Id", request_id);
    res.locals.requestId = request_id;
    res.on("finish", () => {
        const status_code = res.statusCode;
        const level = status_code >= 500 ? "error" : status_code >= 400 ? "warn" : "info";
        const path =
            typeof req.route?.path === "string"
                ? "/api/v1" + req.route.path
                : "/static-or-unmatched";
        if (req.method === "GET" && path === "/api/v1/logs") return;
        const code: Code | undefined = res.locals.code;
        logger[level](
            {
                request_id,
                method: req.method,
                path,
                module: path.split("/")[3] ?? "http",
                user_id: res.locals.user?.id,
                status_code,
                duration_ms: Math.round(performance.now() - start),
                code,
                stack: res.locals.stack,
            },
            code ? responses[code][1] : "Request completed.",
        );
    });
    next();
};

function classify(error: unknown): Code {
    if (error instanceof AppError) return error.code;
    if (error instanceof ZodError) return "VALIDATION_ERROR";
    if (error instanceof MulterError) return "INVALID_IMAGE";
    if (error instanceof Error && ["ValidationError", "CastError"].includes(error.name))
        return "VALIDATION_ERROR";
    if (error && typeof error === "object") {
        if ("code" in error && error.code === 11000) return "CONFLICT";
        if ("status" in error && error.status === 404) return "NOT_FOUND";
        if ("status" in error && Number(error.status) < 500) return "BAD_REQUEST";
    }
    return "INTERNAL_SERVER_ERROR";
}

export const errors: ErrorRequestHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);
    const code = classify(err);
    res.locals.code = code;
    const [status, message] = responses[code];
    if (status >= 500 && err instanceof Error)
        res.locals.stack = err.stack?.split("\n").filter((l) => l.startsWith("    at "));
    const fields: Record<string, string[]> = Object.create(null);
    if (err instanceof ZodError) {
        for (const issue of err.issues)
            (fields[issue.path.join(".") || "request"] ??= []).push(issue.message);
    }
    res.status(status).json({
        success: false,
        code,
        message,
        request_id: res.locals.requestId,
        ...(Object.keys(fields).length && { errors: fields }),
    });
};
