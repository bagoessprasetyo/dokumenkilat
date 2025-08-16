'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { StatusBadge } from './status-badge'
import { StatusActions } from './status-actions'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import { Eye, Edit, Download, MoreHorizontal } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/hooks/use-toast'

type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'void'

interface Invoice {
  id: number
  invoice_number: string | null
  total_amount: number | null
  status: InvoiceStatus
  issue_date: string
  created_at: string
  sent_at?: string
  paid_at?: string
  voided_at?: string
  clients: {
    id: number
    name: string
  } | null
}

interface InvoiceTableProps {
  invoices: Invoice[]
}

export function InvoiceTable({ invoices }: InvoiceTableProps) {
  const [downloadingPDF, setDownloadingPDF] = useState<number | null>(null)
  const { toast } = useToast()

  const handleViewInvoice = (invoiceId: number) => {
    window.location.href = `/invoices/${invoiceId}`
  }

  const handleEditInvoice = (invoiceId: number) => {
    window.location.href = `/invoices/${invoiceId}/edit`
  }

  const handleDownloadPDF = async (invoiceId: number, invoiceNumber: string) => {
    setDownloadingPDF(invoiceId)

    try {
      const response = await fetch(`/api/invoices/${invoiceId}/pdf`)
      
      if (!response.ok) {
        const errorData = await response.text()
        console.error('PDF generation failed:', errorData)
        throw new Error(`Server error: ${response.status}`)
      }

      // Create blob from response
      const blob = await response.blob()
      
      // Verify it's actually a PDF
      if (blob.type !== 'application/pdf') {
        throw new Error('Response is not a valid PDF')
      }
      
      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `Invoice-${invoiceNumber}.pdf`
      document.body.appendChild(link)
      link.click()
      
      // Clean up
      window.URL.revokeObjectURL(url)
      document.body.removeChild(link)

      toast({
        title: "PDF berhasil diunduh",
        description: `Invoice ${invoiceNumber} telah diunduh sebagai file PDF profesional.`,
      })
    } catch (error) {
      console.error('Error downloading PDF:', error)
      toast({
        title: "Gagal mengunduh PDF",
        description: "Terjadi kesalahan saat mengunduh PDF. Pastikan Anda sudah login dan coba lagi.",
        variant: "destructive",
      })
    } finally {
      setDownloadingPDF(null)
    }
  }

  if (invoices.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 dark:text-gray-400">
          Belum ada invoice yang dibuat
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-700">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
              Invoice #
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
              Klien
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
              Total
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
              Tanggal
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {invoices.map((invoice) => (
            <tr 
              key={invoice.id}
              className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {invoice.invoice_number || `INV-${invoice.id.toString().padStart(4, '0')}`}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900 dark:text-white">
                  {invoice.clients?.name || 'Klien tidak diketahui'}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {formatCurrency(invoice.total_amount || 0)}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge 
                  status={invoice.status}
                  timestamps={{
                    created_at: invoice.created_at,
                    sent_at: invoice.sent_at,
                    paid_at: invoice.paid_at,
                    voided_at: invoice.voided_at
                  }}
                  showIcon={true}
                />
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {formatDate(invoice.issue_date)}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex items-center justify-end gap-2">
                  <StatusActions
                    invoiceId={invoice.id}
                    currentStatus={invoice.status}
                    invoiceNumber={invoice.invoice_number || `INV-${invoice.id.toString().padStart(4, '0')}`}
                    variant="dropdown"
                  />
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleViewInvoice(invoice.id)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Lihat
                      </DropdownMenuItem>
                      {invoice.status === 'draft' && (
                        <DropdownMenuItem onClick={() => handleEditInvoice(invoice.id)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem 
                        onClick={() => handleDownloadPDF(
                          invoice.id, 
                          invoice.invoice_number || `INV-${invoice.id.toString().padStart(4, '0')}`
                        )}
                        disabled={downloadingPDF === invoice.id}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        {downloadingPDF === invoice.id ? 'Mengunduh...' : 'Download PDF'}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}