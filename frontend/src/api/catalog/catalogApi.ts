import { api } from "../axios";
import type { Page, ApiResponse } from "@/interfaces/api";
import type { CatalogInput, CatalogItem, CatalogKind } from "@/interfaces/catalog";

export const catalogApi = {
  list: async (kind: CatalogKind, keywords?: string, signal?: AbortSignal) => {
    const items: CatalogItem[] = [];
    for (let page = 1; ; page++) {
      const { data } = await api.get<Page<CatalogItem>>("/" + kind, {
        signal,
        params: { keywords, page, page_size: 100, sort_order: "asc" },
      });
      items.push(...data.data);
      if (!data.pagination.has_next) return items;
    }
  },
  save: async (kind: CatalogKind, { id, name, image }: CatalogInput) => {
    const path = "/" + kind;
    let body: FormData | { name: string } = { name };
    if (kind === "categories" && image) {
      body = new FormData();
      body.append("name", name);
      if (typeof image === "string") body.append("image_url", image);
      else body.append("image", image);
    }
    const response = id
      ? await api.patch<ApiResponse<CatalogItem>>(path + "/" + id, body)
      : await api.post<ApiResponse<CatalogItem>>(path, body);
    return response.data.message;
  },
  remove: async (kind: CatalogKind, id: string) =>
    (await api.delete<ApiResponse<CatalogItem>>("/" + kind + "/" + id)).data.message,
};
