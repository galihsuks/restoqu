import { randomBytes, createHash } from "node:crypto";
import type { Request, Response } from "express";
import { AbilityBuilder, createMongoAbility } from "@casl/ability";
import { Schema, model } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env, secret } from "../../config/env.js";
import { write } from "../../database/write.js";
import { nextNumber } from "../../database/sequence.js";
import { AppError } from "../../constants/responses.js";
import { text } from "../../utils/pagination.js";

const userSchema = new Schema(
    {
        email: { type: String, required: true },
        full_name: String,
        customer_id: Number,
        password: { type: String, select: false },
        token: { type: [String], select: false },
        role: { type: String, enum: ["user", "admin"], default: "user", required: true },
    },
    { timestamps: true },
);
const collation = { locale: "en", strength: 2 };
userSchema.index({ email: 1 }, { unique: true, collation });
const User = model("User", userSchema);
const Session = model(
    "Session",
    new Schema({
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        digest: { type: String, required: true, unique: true },
        expires: { type: Date, required: true, expires: 0 },
    }),
);

export const credentials = z.object({
    email: text.email().toLowerCase(),
    password: z.string().min(1).max(255),
});
export const signup = credentials.extend({
    full_name: text.min(3),
    password: z
        .string()
        .min(8)
        .refine((s) => Buffer.byteLength(s) <= 72, "Use a shorter password."),
});

export async function register(input: z.infer<typeof signup>) {
    if (await User.exists({ email: input.email }).collation(collation))
        throw new AppError("CONFLICT");
    const customer_id = await nextNumber(
        "customer_id",
        async () => (await User.findOne().sort("-customer_id"))?.customer_id ?? 0,
    );
    const user = await User.create({
        ...input,
        customer_id,
        password: await bcrypt.hash(input.password, 12),
    });
    return { data: { _id: user.id, full_name: user.full_name, email: user.email } };
}

const cookie = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/api/v1/auth",
};
const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const active = () => ({ expires: { $gt: new Date() } });
const profile = "_id email full_name customer_id role";

async function issue(res: Response, userId: string, previous?: string) {
    const value = randomBytes(48).toString("hex");
    const maxAge = env.REFRESH_DAYS * 86400000;
    const fields = { digest: digest(value), expires: new Date(Date.now() + maxAge) };
    const session = previous
        ? await Session.findOneAndUpdate({ digest: digest(previous), ...active() }, fields, {
              new: true,
          })
        : await Session.create({ ...fields, user: userId });
    if (!session) throw new AppError("UNAUTHORIZED");
    const user = await User.findById(session.user).select(profile);
    if (!user) throw new AppError("UNAUTHORIZED");
    const token = jwt.sign({ sid: session.id }, secret(), {
        subject: user.id,
        expiresIn: env.ACCESS_MINUTES * 60,
        algorithm: "HS256",
    });
    res.cookie("refresh", value, { ...cookie, maxAge });
    return { data: { user, token } };
}

export const profileInput = z
    .object({
        full_name: signup.shape.full_name.optional(),
        email: signup.shape.email.optional(),
        current_password: credentials.shape.password.optional(),
        new_password: signup.shape.password.optional(),
    })
    .strict();

export async function updateProfile(
    id: string,
    sessionId: string,
    input: z.infer<typeof profileInput>,
) {
    const user = await User.findById(id).select("+password");
    if (!user) throw new AppError("UNAUTHORIZED");
    const { email, full_name, current_password, new_password } = input;
    const sensitive = !!new_password || (email !== undefined && email !== user.email.toLowerCase());
    if (!full_name && !email && !new_password) throw new AppError("BAD_REQUEST");
    if (
        sensitive &&
        (!current_password ||
            !user.password ||
            !(await bcrypt.compare(current_password, user.password)))
    )
        throw new AppError("PASSWORD_INCORRECT");

    const changes = {
        ...(full_name && { full_name }),
        ...(email && { email }),
        ...(new_password && { password: await bcrypt.hash(new_password, 12) }),
    };
    try {
        return await write(async (session) => {
            const data = await User.findOneAndUpdate(
                { _id: id, email: user.email, password: user.password },
                { $set: changes },
                { new: true, session, runValidators: true },
            ).select(profile);
            if (!data) throw new AppError("CONFLICT");
            if (sensitive)
                await Session.deleteMany({ user: id, _id: { $ne: sessionId } }).session(session);
            return { data };
        });
    } catch (error) {
        if (error instanceof Error && "code" in error && error.code === 11000)
            throw new AppError("EMAIL_TAKEN");
        throw error;
    }
}

export async function login(input: z.infer<typeof credentials>, res: Response) {
    const user = await User.findOne({ email: input.email })
        .collation(collation)
        .select("+password");
    if (!user?.password || !(await bcrypt.compare(input.password, user.password))) {
        throw new AppError("INVALID_CREDENTIALS");
    }
    return issue(res, user.id);
}

export async function refresh(req: Request, res: Response) {
    const token = req.cookies?.refresh;
    if (!token || typeof token !== "string") throw new AppError("UNAUTHORIZED");
    return issue(res, "", token);
}

export async function logout(req: Request, res: Response) {
    if (typeof req.cookies?.refresh === "string") {
        await Session.deleteOne({ digest: digest(req.cookies.refresh) });
    }
    const bearer = req.get("authorization")?.replace(/^Bearer /i, "");
    if (bearer) {
        let claims;
        try {
            claims = jwt.verify(bearer, secret(), { algorithms: ["HS256"] });
        } catch {
            claims = null;
        }
        if (claims && typeof claims !== "string" && claims.sid && claims.sub) {
            await Session.deleteOne({ _id: claims.sid, user: claims.sub });
        }
    }
    res.clearCookie("refresh", cookie);
    return { data: null };
}

export type Access = "public" | "signed" | "admin" | "user";
export async function authorize(req: Request, res: Response, access: Access) {
    if (access === "public") return;
    let claims;
    try {
        claims = jwt.verify(req.get("authorization")?.replace(/^Bearer /i, "") ?? "", secret(), {
            algorithms: ["HS256"],
        });
    } catch {
        throw new AppError("UNAUTHORIZED");
    }
    if (
        typeof claims === "string" ||
        !claims.sid ||
        !claims.sub ||
        !(await Session.exists({ _id: claims.sid, user: claims.sub, ...active() }))
    ) {
        throw new AppError("UNAUTHORIZED");
    }
    const user = await User.findById(claims.sub).select(profile);
    if (!user) throw new AppError("UNAUTHORIZED");
    res.locals.user = user;
    res.locals.sessionId = claims.sid;
    const { can, build } = new AbilityBuilder(createMongoAbility);
    can("access", "signed");
    can("access", user.role);
    if (!build().can("access", access)) throw new AppError("FORBIDDEN");
}
