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

export const profileSchema = registerSchema.pick({ full_name: true, email: true }).extend({
  current_password: loginSchema.shape.password.optional(),
});
export const passwordSchema = z
  .object({
    current_password: loginSchema.shape.password,
    new_password: registerSchema.shape.password,
    confirm_password: z.string(),
  })
  .refine((values) => values.new_password === values.confirm_password, {
    path: ["confirm_password"],
    message: "Passwords do not match.",
  });
export type ProfilePayload =
  z.infer<typeof profileSchema> | Omit<z.infer<typeof passwordSchema>, "confirm_password">;

export type LoginPayload = z.infer<typeof loginSchema>;

export type RegisterPayload = z.infer<typeof registerSchema>;
