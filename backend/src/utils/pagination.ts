import { z } from "zod";

export const paging = z.object({
    page: z.coerce.number().int().min(1).max(1000000).default(1),
    page_size: z.coerce.number().int().min(1).max(100).default(10),
    sort_order: z.enum(["asc", "desc"]).default("desc"),
});
export const keywords = z.string().trim().max(100).default("");
export const id = z.string().regex(/^[0-9a-f]{24}$/i, "Please provide a valid ID.");
export const text = z.string().trim().min(1).max(255);
export type Page = z.infer<typeof paging>;
export const offset = (p: Page) => (p.page - 1) * p.page_size;

export function pagination({ page, page_size }: Page, total_items: number) {
    const total_pages = Math.ceil(total_items / page_size);
    return {
        page,
        page_size,
        total_items,
        total_pages,
        has_next: page < total_pages,
        has_prev: page > 1,
    };
}

export const search = (value: string) =>
    new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
