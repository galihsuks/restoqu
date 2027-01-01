import { z } from "zod";

export const productSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^PRD-[0-9]{5,12}$/, "Use PRD- followed by 5 to 12 digits, e.g. PRD-00001."),
  name: z.string().trim().min(3),
  stock: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  price: z.number().int().min(0).max(1e10),
  description: z.string().max(1000),
  category: z.string().min(1),
  tags: z.array(z.string().min(1)).max(30),
});

export type ProductValues = z.infer<typeof productSchema>;
