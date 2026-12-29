import { Router, type Request, type Response, type RequestHandler } from "express";
import { z } from "zod";
import {
    OpenAPIRegistry,
    OpenApiGeneratorV31,
    extendZodWithOpenApi,
} from "@asteasolutions/zod-to-openapi";
import { authorize, type Access } from "../modules/auth/auth.service.js";
import { responses, type Code } from "../constants/responses.js";
import { sample, bodies } from "../docs/examples.js";
import { id, type pagination } from "./pagination.js";

extendZodWithOpenApi(z);
export const api = Router();
const registry = new OpenAPIRegistry();
registry.registerComponent("securitySchemes", "bearer", {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
});
registry.registerComponent("securitySchemes", "session", {
    type: "apiKey",
    in: "cookie",
    name: "refresh",
});
const page = registry.register(
    "Pagination",
    z.object({
        page: z.number(),
        page_size: z.number(),
        total_items: z.number(),
        total_pages: z.number(),
        has_next: z.boolean(),
        has_prev: z.boolean(),
    }),
);
const failure = registry.register(
    "Failure",
    z.object({
        success: z.literal(false),
        code: z.string(),
        message: z.string(),
        request_id: z.string(),
        errors: z.record(z.string(), z.array(z.string())).optional(),
    }),
);
type Result = { data: unknown; pagination?: ReturnType<typeof pagination> };
type Context = {
    id: string;
    req: Request;
    res: Response;
    user: { id: string; role: string };
    file?: Express.Multer.File;
};
type Options = {
    upload?: RequestHandler;
    paged?: boolean;
    output?: z.ZodType;
    description?: string;
};

export function route<S extends z.ZodObject>(
    method: "get" | "post" | "put" | "patch" | "delete",
    path: string,
    access: Access,
    code: Code,
    schema: S,
    handle: (input: z.output<S>, ctx: Context) => Promise<Result>,
    options: Options = {},
) {
    const [status, message] = responses[code];
    const params = path.includes(":id") ? z.object({ id }) : undefined;
    const isQuery = method === "get" || method === "delete";
    const session = path === "/auth/refresh" || path === "/auth/logout";
    const success = z.object({
        success: z.literal(true),
        code: z.literal(code),
        message: z.literal(message),
        data: options.output ?? z.unknown(),
        ...(options.paged ? { pagination: page } : {}),
    });
    const example = {
        success: true,
        code,
        message,
        data: sample(code, path),
        ...(options.paged && {
            pagination: {
                page: 1,
                page_size: 10,
                total_items: 1,
                total_pages: 1,
                has_next: false,
                has_prev: false,
            },
        }),
    };
    const tag = path.split("/")[1];
    registry.registerPath({
        method,
        path: "/api/v1" + path.replace(":id", "{id}"),
        tags: [tag],
        summary: method.toUpperCase() + " " + path,
        description:
            "Access: " +
            (session ? "Refresh cookie" : access) +
            ". " +
            (options.description ?? message),
        security: session ? [{ session: [] }] : access === "public" ? [] : [{ bearer: [] }],
        request: {
            params,
            query: isQuery ? schema : undefined,
            body:
                isQuery || !Object.keys(schema.shape).length
                    ? undefined
                    : {
                          required: true,
                          content: options.upload
                              ? {
                                    "multipart/form-data": {
                                        example: bodies[code],
                                        schema: schema.extend({
                                            image: z
                                                .string()
                                                .openapi({ format: "binary" })
                                                .optional(),
                                        }),
                                    },
                                }
                              : { "application/json": { schema, example: bodies[code] } },
                      },
        },
        responses: {
            [status]: {
                description: message,
                content: { "application/json": { schema: success, example } },
            },
            ...Object.fromEntries(
                [400, 401, 403, 404, 409, 422, 500, 503].map((n) => [
                    n,
                    {
                        description:
                            Object.values(responses).find(([s]) => s === n)?.[1] ??
                            "Request failed.",
                        content: {
                            "application/json": {
                                schema: failure,
                                example: {
                                    success: false,
                                    request_id: "req-5b783",
                                    code: Object.keys(responses).find(
                                        (key) => responses[key as Code][0] === n,
                                    ),
                                    message: Object.values(responses).find(([s]) => s === n)?.[1],
                                },
                            },
                        },
                    },
                ]),
            ),
        },
    });
    const check: RequestHandler = async (req, res, next) => {
        await authorize(req, res, access);
        next();
    };
    const controller: RequestHandler = async (req, res) => {
        const key = params?.parse(req.params).id ?? "";
        const input = z.parse(schema, isQuery ? req.query : (req.body ?? {}));
        const result = await handle(input, {
            id: key,
            req,
            res,
            file: req.file,
            user: res.locals.user,
        });
        res.locals.code = code;
        res.status(status).json({ success: true, code, message, ...result });
    };
    api[method](path, check, ...(options.upload ? [options.upload] : []), controller);
}

export const document = () =>
    new OpenApiGeneratorV31(registry.definitions).generateDocument({
        openapi: "3.1.0",
        info: { title: "Restoqu API", version: "1.0.0" },
    });
