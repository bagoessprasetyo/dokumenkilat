import * as z from "zod"

// Line item schema
export const lineItemSchema = z.object({
  description: z.string().min(1, "Deskripsi harus diisi"),
  quantity: z.number().min(1, "Jumlah minimal 1").max(9999, "Jumlah maksimal 9999"),
  price: z.number().min(0, "Harga tidak boleh negatif").max(999999999, "Harga terlalu besar"),
  amount: z.number().min(0, "Total tidak boleh negatif"),
})

// Client schema for inline creation
export const clientSchema = z.object({
  name: z.string().min(1, "Nama klien harus diisi"),
  address: z.string().optional(),
  email: z.string().email("Format email tidak valid").optional().or(z.literal("")),
})

// Invoice form schema
export const invoiceFormSchema = z.object({
  invoice_number: z.string().min(1, "Nomor invoice harus diisi"),
  issue_date: z.date(),
  due_date: z.date(),
  client: clientSchema,
  line_items: z.array(lineItemSchema).min(1, "Minimal satu item harus diisi"),
  tax_percentage: z.number().min(0, "Pajak tidak boleh negatif").max(100, "Pajak maksimal 100%").optional(),
  notes: z.string().optional(),
  subtotal: z.number().min(0),
  tax_amount: z.number().min(0),
  total_amount: z.number().min(0),
}).refine((data) => {
  // Ensure due date is after issue date
  return data.due_date >= data.issue_date
}, {
  message: "Tanggal jatuh tempo harus setelah tanggal terbit",
  path: ["due_date"],
})

export type LineItem = z.infer<typeof lineItemSchema>
export type ClientData = z.infer<typeof clientSchema>
export type InvoiceFormData = z.infer<typeof invoiceFormSchema>

// Default line item
export const defaultLineItem: Partial<LineItem> = {
  description: "",
  quantity: 1,
  price: 0,
  amount: 0,
}

// Default client
export const defaultClient: ClientData = {
  name: "",
  address: "",
  email: "",
}