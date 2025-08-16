'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { DatePicker } from '@/components/ui/date-picker'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/hooks/use-toast'
import { useRouter } from 'next/navigation'
import { 
  Send, 
  CheckCircle, 
  X, 
  MoreHorizontal,
  Calendar,
  CreditCard,
  AlertTriangle,
  Clock
} from 'lucide-react'

type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'void'

interface StatusActionsProps {
  invoiceId: number
  currentStatus: InvoiceStatus
  invoiceNumber: string
  className?: string
  variant?: 'buttons' | 'dropdown'
}

interface StatusUpdateData {
  status: InvoiceStatus
  reason?: string
  payment_date?: string
  payment_method?: string
}

const statusConfig = {
  draft: {
    label: 'Draft',
    color: 'bg-gray-100 text-gray-800 border-gray-200',
    actions: ['sent', 'void']
  },
  sent: {
    label: 'Terkirim',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    actions: ['paid', 'void']
  },
  paid: {
    label: 'Lunas',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    actions: ['void']
  },
  void: {
    label: 'Batal',
    color: 'bg-red-50 text-red-700 border-red-200',
    actions: []
  }
}

const actionConfig = {
  draft: {
    label: 'Edit Draft',
    icon: Send,
    color: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
    description: 'Edit draft invoice'
  },
  sent: {
    label: 'Kirim Invoice',
    icon: Send,
    color: 'bg-indonesian-gold hover:bg-indonesian-gold/90 text-indonesian-navy',
    description: 'Kirim invoice ini ke klien'
  },
  paid: {
    label: 'Tandai Lunas',
    icon: CheckCircle,
    color: 'bg-indonesian-green hover:bg-indonesian-green/90 text-white',
    description: 'Tandai invoice sebagai sudah dibayar'
  },
  void: {
    label: 'Batalkan',
    icon: X,
    color: 'bg-red-500 hover:bg-red-600 text-white',
    description: 'Batalkan invoice ini'
  }
}

export function StatusActions({ 
  invoiceId, 
  currentStatus, 
  invoiceNumber,
  className,
  variant = 'buttons'
}: StatusActionsProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState<InvoiceStatus | null>(null)
  const [formData, setFormData] = useState({
    payment_date: new Date(),
    payment_method: '',
    void_reason: ''
  })
  const { toast } = useToast()
  const router = useRouter()

  const availableActions = statusConfig[currentStatus].actions

  const updateStatus = async (data: StatusUpdateData) => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/invoices/${invoiceId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to update status')
      }

      toast({
        title: "Status berhasil diperbarui",
        description: result.message,
      })

      // Refresh the page to show updated status
      router.refresh()
      setDialogOpen(null)

    } catch (error) {
      console.error('Error updating status:', error)
      toast({
        title: "Gagal memperbarui status",
        description: error instanceof Error ? error.message : "Terjadi kesalahan. Silakan coba lagi.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickAction = (action: InvoiceStatus) => {
    if (action === 'sent') {
      // Quick send - no additional data needed
      updateStatus({ status: 'sent' })
    } else {
      // Open dialog for paid/void actions that need additional data
      setDialogOpen(action)
    }
  }

  const handleDialogSubmit = () => {
    if (!dialogOpen) return

    const data: StatusUpdateData = { status: dialogOpen }

    if (dialogOpen === 'paid') {
      data.payment_date = formData.payment_date.toISOString().split('T')[0]
      data.payment_method = formData.payment_method
    } else if (dialogOpen === 'void') {
      data.reason = formData.void_reason
    }

    updateStatus(data)
  }

  // Don't show any actions if status is void or no actions available
  if (availableActions.length === 0) {
    return null
  }

  const renderActionButton = (action: InvoiceStatus) => {
    const config = actionConfig[action]
    const Icon = config.icon

    return (
      <Button
        key={action}
        onClick={() => handleQuickAction(action)}
        disabled={isLoading}
        className={config.color}
        size="sm"
      >
        <Icon className="w-4 h-4 mr-2" />
        {config.label}
      </Button>
    )
  }

  const renderDropdownAction = (action: InvoiceStatus) => {
    const config = actionConfig[action]
    const Icon = config.icon

    return (
      <DropdownMenuItem
        key={action}
        onClick={() => handleQuickAction(action)}
        className="flex items-center gap-2"
      >
        <Icon className="w-4 h-4" />
        <div>
          <div className="font-medium">{config.label}</div>
          <div className="text-xs text-gray-500">{config.description}</div>
        </div>
      </DropdownMenuItem>
    )
  }

  return (
    <>
      <div className={className}>
        {variant === 'buttons' ? (
          <div className="flex items-center gap-2">
            {availableActions.map(action => renderActionButton(action as InvoiceStatus))}
          </div>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {availableActions.map(action => renderDropdownAction(action as InvoiceStatus))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Payment Dialog */}
      <Dialog open={dialogOpen === 'paid'} onOpenChange={() => setDialogOpen(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-indonesian-green" />
              Tandai Invoice Sebagai Lunas
            </DialogTitle>
            <DialogDescription>
              Tandai invoice {invoiceNumber} sebagai sudah dibayar
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="payment_date">Tanggal Pembayaran</Label>
              <DatePicker
                date={formData.payment_date}
                onSelect={(date) => date && setFormData(prev => ({...prev, payment_date: date}))}
                placeholder="Pilih tanggal pembayaran"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment_method">Metode Pembayaran (opsional)</Label>
              <Input
                id="payment_method"
                value={formData.payment_method}
                onChange={(e) => setFormData(prev => ({...prev, payment_method: e.target.value}))}
                placeholder="Transfer Bank, Tunai, dll."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(null)}>
              Batal
            </Button>
            <Button 
              onClick={handleDialogSubmit}
              disabled={isLoading}
              className="bg-indonesian-green hover:bg-indonesian-green/90 text-white"
            >
              {isLoading ? 'Memproses...' : 'Tandai Lunas'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Void Dialog */}
      <Dialog open={dialogOpen === 'void'} onOpenChange={() => setDialogOpen(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              Batalkan Invoice
            </DialogTitle>
            <DialogDescription>
              Batalkan invoice {invoiceNumber}. Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="void_reason">Alasan Pembatalan (opsional)</Label>
              <Textarea
                id="void_reason"
                value={formData.void_reason}
                onChange={(e) => setFormData(prev => ({...prev, void_reason: e.target.value}))}
                placeholder="Jelaskan alasan pembatalan invoice..."
                rows={3}
              />
            </div>

            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-red-800 mb-1">Perhatian:</p>
                    <p className="text-red-700">
                      Invoice yang dibatalkan tidak dapat diedit atau diaktifkan kembali. 
                      Pastikan Anda yakin dengan tindakan ini.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(null)}>
              Batal
            </Button>
            <Button 
              onClick={handleDialogSubmit}
              disabled={isLoading}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              {isLoading ? 'Membatalkan...' : 'Batalkan Invoice'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}