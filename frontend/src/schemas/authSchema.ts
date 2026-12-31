import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(255),
});

export const registerSchema = loginSchema.extend({
  full_name: z.string().trim().min(3).max(255),
  password: z
    .string()
    .min(8)
    .refine((value) => new TextEncoder().encode(value).length <= 72, "Use a shorter password."),
});

export type LoginPayload = z.infer<typeof loginSchema>;

export type RegisterPayload = z.infer<typeof registerSchema>;
