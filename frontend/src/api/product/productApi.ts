import { api } from "../axios";
import type { ApiResponse, Page } from "@/interfaces/api";
import type { Product, ProductDetail, ProductListQuery } from "@/interfaces/product";
import type { ProductValues } from "@/schemas/productSchema";

export const productApi = {
  nextCode: async () =>
    (await api.post<ApiResponse<{ code: string }>>("/products/next-code")).data.data.code,
  index: async (params: ProductListQuery) =>
    (await api.get<Page<Product>>("/products", { params })).data,
  detail: async (id: string) =>
    (await api.get<ApiResponse<ProductDetail>>("/products/" + id)).data.data,
  remove: async (id: string) =>
    (await api.delete<ApiResponse<Product>>("/products/" + id)).data.message,
  save: async ({
    id,
    values,
    image,
  }: {
    id?: string;
    values: ProductValues;
    image?: File | string;
  }) => {
    const body = new FormData();
    const { tags, ...fields } = values;
    for (const [key, value] of Object.entries(fields)) body.append(key, String(value));
    if (!tags.length) body.append("clear_tags", "true");
    tags.forEach((tag) => body.append("tags[]", tag));
    if (typeof image === "string") body.append("image_url", image);
    else if (image) body.append("image", image);
    const response = id
      ? await api.patch<ApiResponse<Product>>("/products/" + id, body)
      : await api.post<ApiResponse<Product>>("/products", body);
    return response.data.message;
  },
};
