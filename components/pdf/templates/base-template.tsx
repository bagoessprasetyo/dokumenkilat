import React from 'react'
import { StyleSheet } from '@react-pdf/renderer'
import { InvoiceTemplate } from '@/types/invoice-template'

export interface BaseTemplateProps {
  template: InvoiceTemplate
  invoice: {
    id: number
    invoice_number: string
    issue_date: string
    due_date: string
    status: string
    total_amount: number
    tax_amount: number
    line_items: Array<{
      description: string
      quantity: number
      price: number
      amount: number
    }>
  }
  client: {
    name: string
    address?: string | null
    email?: string | null
  }
  profile: {
    company_name?: string | null
    company_address?: string | null
    company_phone?: string | null
    company_logo_url?: string | null
    bank_details?: any
  }
}

// Base styles that can be customized per template
export const createBaseStyles = (template: InvoiceTemplate) => StyleSheet.create({
  page: {
    fontFamily: 'Inter',
    fontSize: 10,
    paddingTop: 35,
    paddingBottom: 65,
    paddingHorizontal: 35,
    backgroundColor: '#ffffff',
  },
  
  // Header styles based on template
  header: {
    flexDirection: 'row',
    justifyContent: template.layout_config.header_style === 'minimal' ? 'flex-start' : 'space-between',
    alignItems: template.layout_config.header_style === 'executive' ? 'center' : 'flex-start',
    marginBottom: template.layout_config.header_style === 'startup' ? 20 : 30,
    paddingBottom: template.layout_config.header_style === 'corporate' ? 20 : 0,
    borderBottomWidth: template.layout_config.header_style === 'corporate' ? 2 : 0,
    borderBottomColor: template.color_scheme.primary,
  },
  
  companySection: {
    flexDirection: 'column',
    flex: 1,
  },
  
  companyName: {
    fontSize: template.layout_config.header_style === 'startup' ? 20 : 24,
    fontWeight: 'bold',
    color: template.color_scheme.primary,
    marginBottom: 8,
  },
  
  companyDetails: {
    fontSize: 9,
    color: template.color_scheme.text,
    lineHeight: 1.4,
    opacity: 0.8,
  },
  
  logo: {
    width: template.layout_config.header_style === 'minimal' ? 60 : 80,
    height: template.layout_config.header_style === 'minimal' ? 60 : 80,
  },
  
  invoiceTitle: {
    fontSize: template.layout_config.header_style === 'minimal' ? 28 : 36,
    fontWeight: 'bold',
    color: template.color_scheme.primary,
    textAlign: template.layout_config.header_style === 'startup' ? 'left' : 'right',
    marginBottom: 10,
  },
  
  // Invoice info section
  invoiceInfoSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    backgroundColor: template.layout_config.header_style === 'executive' ? template.color_scheme.primary + '10' : 'transparent',
    padding: template.layout_config.header_style === 'executive' ? 15 : 0,
  },
  
  infoColumn: {
    flex: 1,
  },
  
  infoRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  
  infoLabel: {
    fontSize: 9,
    color: template.color_scheme.text,
    width: 100,
    fontWeight: 'bold',
    opacity: 0.7,
  },
  
  infoValue: {
    fontSize: 10,
    color: template.color_scheme.text,
  },
  
  // Client section
  clientSection: {
    backgroundColor: template.layout_config.table_style === 'premium' ? template.color_scheme.accent + '15' : '#f9fafb',
    padding: template.layout_config.table_style === 'premium' ? 20 : 15,
    borderRadius: template.layout_config.table_style === 'modern' ? 8 : 4,
    marginBottom: 25,
    borderLeftWidth: template.layout_config.table_style === 'premium' ? 4 : 0,
    borderLeftColor: template.color_scheme.accent,
  },
  
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: template.color_scheme.primary,
    marginBottom: 8,
  },
  
  clientName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: template.color_scheme.text,
    marginBottom: 4,
  },
  
  clientDetails: {
    fontSize: 9,
    color: template.color_scheme.text,
    lineHeight: 1.4,
    opacity: 0.8,
  },
})

// Helper function to format currency in Indonesian Rupiah
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Helper function to format date in Indonesian
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}