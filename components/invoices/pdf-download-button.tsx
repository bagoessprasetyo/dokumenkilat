'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { TemplateId } from '@/types/invoice-template'

interface PDFDownloadButtonProps {
  invoiceId: number
  invoiceNumber: string
  templateId?: TemplateId
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'destructive'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  className?: string
}

export function PDFDownloadButton({ 
  invoiceId, 
  invoiceNumber,
  templateId = 'classic',
  variant = 'outline',
  size = 'sm',
  className = ''
}: PDFDownloadButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false)
  const { toast } = useToast()

  const handleDownloadPDF = async () => {
    setIsDownloading(true)

    try {
      const response = await fetch(`/api/invoices/${invoiceId}/pdf?template=${templateId}`)
      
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
      setIsDownloading(false)
    }
  }

  return (
    <Button 
      variant={variant}
      size={size}
      onClick={handleDownloadPDF}
      disabled={isDownloading}
      className={className}
    >
      <Download className="w-4 h-4 mr-2" />
      {isDownloading ? 'Mengunduh...' : 'Download PDF'}
    </Button>
  )
}