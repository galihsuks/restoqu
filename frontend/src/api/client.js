import useUserStore from "../../store/userStore";
import useCartStore from "../../store/cartStore";

const base = (import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "") + "/api/v1";
let pendingRefresh;

async function renew() {
    const response = await fetch(base + "/auth/refresh", { method: "POST", credentials: "include" });
    if (!response.ok) {
        if (response.status === 401) {
            useUserStore.getState().emptyUser();
            useCartStore.getState().setCart([]);
        }
        return null;
    }
    const { data } = await response.json();
    useUserStore.getState().setUser({ ...data.user, token: data.token });
    return data.token;
}

export async function apiFetch(path, options = {}) {
    const headers = new Headers(options.headers);
    const send = () => fetch(base + path, { ...options, headers, credentials: "include" });
    const response = await send();
    if (response.status !== 401 || !headers.has("Authorization")) return response;
    const current = useUserStore.getState().userToken;
    const token = current && headers.get("Authorization") !== "Bearer " + current
        ? current
        : await (pendingRefresh ??= renew().finally(() => { pendingRefresh = undefined; }));
    if (!token) return response;
    headers.set("Authorization", "Bearer " + token);
    return send();
}
