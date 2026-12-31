import { z } from "zod";

export const imageLinkSchema = z
  .string()
  .trim()
  .max(4096)
  .refine((value) => {
    if (!/^https?:\/\/[^\s\\]+$/i.test(value)) return false;
    try {
      const url = new URL(value);
      return !!url.hostname && !url.username && !url.password;
    } catch {
      return false;
    }
  }, "Enter an HTTP or HTTPS image URL without credentials.");
