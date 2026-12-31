import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { App } from "./App";
import "./index.css";
import "./App.scss";
// Discard only persisted data from the previous Restoqu stores.
try {
  for (const key of ["user-storage", "cart-storage"]) {
    const value = localStorage.getItem(key);
    if (!value) continue;
    const { state } = JSON.parse(value);
    if (state && (key === "user-storage" ? "userToken" in state : "cart" in state))
      localStorage.removeItem(key);
  }
} catch {
  // Storage may be unavailable in private browsing.
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>,
);
