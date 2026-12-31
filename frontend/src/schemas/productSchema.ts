import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(3),
  price: z.number().int().min(0).max(1e10),
  description: z.string().max(1000),
  category: z.string().min(1),
  tags: z.array(z.string().min(1)).max(30),
});

export type ProductValues = z.infer<typeof productSchema>;
