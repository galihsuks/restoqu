import { z } from "zod";
const field = z.string().trim().min(1);

export const addressSchema = z.object({
  provinsi: field,
  kabupaten: field,
  kecamatan: field,
  kelurahan: field,
  kodepos: z.string().regex(/^\d{5}$/),
  detail: field.max(1000),
});

export type AddressFormValues = z.infer<typeof addressSchema>;
