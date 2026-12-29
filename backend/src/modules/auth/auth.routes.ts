import { z } from "zod";
import { route } from "../../utils/route.js";
import { credentials, signup, login, register, refresh, logout } from "./auth.service.js";

const empty = z.object({});
const session = {
    output: z.object({
        token: z.string(),
        user: z.object({
            _id: z.string(),
            email: z.string(),
            full_name: z.string(),
            role: z.string(),
        }),
    }),
};
route("post", "/auth/register", "public", "REGISTER_SUCCESS", signup, register);
route(
    "post",
    "/auth/login",
    "public",
    "LOGIN_SUCCESS",
    credentials,
    (input, { res }) => login(input, res),
    session,
);
route(
    "post",
    "/auth/refresh",
    "public",
    "SESSION_REFRESHED",
    empty,
    (_, { req, res }) => refresh(req, res),
    session,
);
route("post", "/auth/logout", "public", "LOGOUT_SUCCESS", empty, (_, { req, res }) =>
    logout(req, res),
);
route("get", "/auth/me", "signed", "PROFILE_RETRIEVED", empty, async (_, { user }) => ({
    data: user,
}));
