export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          company_name: string | null
          company_logo_url: string | null
          company_address: string | null
          company_phone: string | null
          bank_details: Json | null
        }
        Insert: {
          id: string
          company_name?: string | null
          company_logo_url?: string | null
          company_address?: string | null
          company_phone?: string | null
          bank_details?: Json | null
        }
        Update: {
          id?: string
          company_name?: string | null
          company_logo_url?: string | null
          company_address?: string | null
          company_phone?: string | null
          bank_details?: Json | null
        }
      }
      clients: {
        Row: {
          id: number
          user_id: string
          name: string
          address: string | null
          email: string | null
        }
        Insert: {
          id?: number
          user_id: string
          name: string
          address?: string | null
          email?: string | null
        }
        Update: {
          id?: number
          user_id?: string
          name?: string
          address?: string | null
          email?: string | null
        }
      }
      invoices: {
        Row: {
          id: number
          user_id: string
          client_id: number | null
          invoice_number: string | null
          issue_date: string
          due_date: string | null
          status: string
          line_items: Json | null
          total_amount: number | null
          tax_amount: number | null
          created_at: string
        }
        Insert: {
          id?: number
          user_id: string
          client_id?: number | null
          invoice_number?: string | null
          issue_date?: string
          due_date?: string | null
          status?: string
          line_items?: Json | null
          total_amount?: number | null
          tax_amount?: number | null
          created_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          client_id?: number | null
          invoice_number?: string | null
          issue_date?: string
          due_date?: string | null
          status?: string
          line_items?: Json | null
          total_amount?: number | null
          tax_amount?: number | null
          created_at?: string
        }
      }
    }
  }
}

export type LineItem = {
  description: string
  quantity: number
  price: number
  amount: number
}

export type BankDetails = {
  bank_name: string
  account_number: string
  account_holder_name: string
}