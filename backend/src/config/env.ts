import "dotenv/config";
import { z } from "zod";

const positive = z.coerce.number().int().positive();
export const env = z
    .object({
        PORT: positive.default(3000),
        FRONTEND_URL: z.url().default("http://localhost:5173"),
        SWAGGER_ENABLED: z.stringbool().default(false),
        ACCESS_MINUTES: positive.default(15),
        REFRESH_DAYS: positive.default(7),
        LOG_DAYS: positive.default(30),
        TIMEZONE: z.string().default("Asia/Jakarta"),
        DELIVERY_FEE: z.coerce.number().int().nonnegative().default(15000),
        NODE_ENV: z.string().default("development"),
    })
    .parse(process.env);

export function secret() {
    const value = process.env.SECRET_KEY;
    if (!value || value.length < 32)
        throw new Error("Set SECRET_KEY to at least 32 random characters.");
    return value;
}
