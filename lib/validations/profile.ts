import * as z from "zod"

export const profileSchema = z.object({
  company_name: z.string().min(1, "Nama perusahaan harus diisi"),
  company_address: z.string().min(1, "Alamat perusahaan harus diisi"),
  company_phone: z
    .string()
    .min(1, "Nomor telepon harus diisi")
    .regex(/^(\+62|62|0)[0-9]{9,12}$/, "Format nomor telepon Indonesia tidak valid"),
  bank_name: z.string().min(1, "Nama bank harus dipilih"),
  account_number: z.string().min(1, "Nomor rekening harus diisi"),
  account_holder_name: z.string().min(1, "Nama pemilik rekening harus diisi"),
})

export type ProfileFormData = z.infer<typeof profileSchema>