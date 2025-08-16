'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DatePicker } from '@/components/ui/date-picker'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { useToast } from '@/hooks/use-toast'
import { 
  InvoiceFormData, 
  invoiceFormSchema, 
  defaultLineItem,
  defaultClient,
  LineItem
} from '@/lib/validations/invoice'
import { generateInvoiceNumber, calculateInvoiceTotals } from '@/lib/utils/invoice'
import { formatCurrency } from '@/lib/utils/format'
import { createClient } from '@/lib/supabase/client'
import { ClientCombobox } from './client-combobox'
import { LineItemsTable } from './line-items-table'
import { PDFDownloadButton } from './pdf-download-button'
import { FormValidationSummary } from './form-validation-summary'
import { TemplateSelector } from '@/components/templates/template-selector'
import { TemplateId } from '@/types/invoice-template'
import { 
  Save, 
  FileText, 
  User, 
  ShoppingCart, 
  Calculator, 
  StickyNote, 
  CheckCircle,
  Clock,
  ChevronRight,
  AlertTriangle,
  Palette
} from 'lucide-react'

interface InvoiceFormProps {
  userId: string
}

export function InvoiceForm({ userId }: InvoiceFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [savedInvoiceId, setSavedInvoiceId] = useState<number | null>(null)
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [currentStep, setCurrentStep] = useState(1)
  const [showPreview, setShowPreview] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('classic')
  const [userTier, setUserTier] = useState<'free' | 'premium' | 'enterprise'>('free')
  const { toast } = useToast()
  const router = useRouter()
  const supabase = createClient()

  const steps = [
    { id: 1, title: 'Detail Invoice', icon: FileText },
    { id: 2, title: 'Info Klien', icon: User },
    { id: 3, title: 'Item & Total', icon: Calculator },
    { id: 4, title: 'Template Design', icon: Palette }
  ]

  // Initialize form with default values
  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      invoice_number: '',
      issue_date: new Date(),
      due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      client: defaultClient,
      line_items: [{ ...defaultLineItem } as LineItem],
      tax_percentage: 0,
      notes: '',
      subtotal: 0,
      tax_amount: 0,
      total_amount: 0,
    },
  })

  // Generate invoice number on mount
  useEffect(() => {
    async function getInvoiceNumber() {
      try {
        const number = await generateInvoiceNumber(userId)
        setInvoiceNumber(number)
        form.setValue('invoice_number', number)
      } catch (error) {
        console.error('Error generating invoice number:', error)
        // Fallback number
        const fallback = `INV-${new Date().getFullYear()}-0001`
        setInvoiceNumber(fallback)
        form.setValue('invoice_number', fallback)
      }
    }
    getInvoiceNumber()
  }, [userId, form])

  // Watch line items and tax percentage for real-time calculations
  const watchedLineItems = form.watch('line_items')
  const watchedTaxPercentage = form.watch('tax_percentage')

  // Update totals whenever line items or tax percentage changes
  useEffect(() => {
    if (watchedLineItems && watchedLineItems.length > 0) {
      const { subtotal, taxAmount, total } = calculateInvoiceTotals(
        watchedLineItems,
        watchedTaxPercentage || 0
      )

      form.setValue('subtotal', subtotal)
      form.setValue('tax_amount', taxAmount)
      form.setValue('total_amount', total)
    }
  }, [watchedLineItems, watchedTaxPercentage, form])

  const onSubmit = async (data: InvoiceFormData) => {
    setIsLoading(true)

    try {
      // First, save or get the client
      let clientId: number | null = null

      if (data.client.name) {
        // Check if client already exists
        const { data: existingClients } = await supabase
          .from('clients')
          .select('id')
          .eq('user_id', userId)
          .eq('name', data.client.name)
          .limit(1)

        if (existingClients && existingClients.length > 0) {
          clientId = existingClients[0].id
        } else {
          // Create new client
          const { data: newClient, error: clientError } = await supabase
            .from('clients')
            .insert({
              user_id: userId,
              name: data.client.name,
              address: data.client.address || null,
              email: data.client.email || null,
            })
            .select('id')
            .single()

          if (clientError) {
            throw clientError
          }

          clientId = newClient.id
        }
      }

      // Save the invoice
      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .insert({
          user_id: userId,
          client_id: clientId,
          invoice_number: data.invoice_number,
          issue_date: data.issue_date.toISOString().split('T')[0],
          due_date: data.due_date.toISOString().split('T')[0],
          status: 'draft',
          line_items: data.line_items,
          total_amount: data.total_amount,
          tax_amount: data.tax_amount,
        })
        .select('id')
        .single()

      if (invoiceError) {
        throw invoiceError
      }

      // Save invoice ID for PDF generation
      setSavedInvoiceId(invoice.id)

      toast({
        title: "Invoice berhasil dibuat",
        description: `Invoice ${data.invoice_number} telah disimpan sebagai draft.`,
      })

      // Don't redirect immediately - allow user to generate PDF first
    } catch (error) {
      console.error('Error saving invoice:', error)
      toast({
        title: "Gagal menyimpan invoice",
        description: "Terjadi kesalahan saat menyimpan invoice. Silakan coba lagi.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }


  const subtotal = form.watch('subtotal') || 0
  const taxAmount = form.watch('tax_amount') || 0
  const totalAmount = form.watch('total_amount') || 0
  const watchedClient = form.watch('client')

  // Calculate form validation status
  const formState = form.formState
  const isFormValid = Object.keys(formState.errors).length === 0
  
  const getValidationErrors = () => {
    const errors: Array<{field: string, message: string, type: 'error' | 'warning'}> = []
    
    if (formState.errors.client?.name) {
      errors.push({
        field: 'Nama Klien',
        message: formState.errors.client.name.message || 'Nama klien harus diisi',
        type: 'error'
      })
    }
    
    if (formState.errors.line_items) {
      errors.push({
        field: 'Item Invoice',
        message: 'Minimal satu item dengan deskripsi harus diisi',
        type: 'error'
      })
    }
    
    if (formState.errors.due_date) {
      errors.push({
        field: 'Tanggal Jatuh Tempo',
        message: formState.errors.due_date.message || 'Tanggal tidak valid',
        type: 'error'
      })
    }
    
    // Warnings
    if (watchedClient?.name && !watchedClient?.email) {
      errors.push({
        field: 'Email Klien',
        message: 'Email klien membantu untuk pengiriman invoice',
        type: 'warning'
      })
    }
    
    if (totalAmount === 0) {
      errors.push({
        field: 'Total Invoice',
        message: 'Total invoice adalah Rp 0. Pastikan harga item sudah benar',
        type: 'warning'
      })
    }
    
    return errors
  }
  
  const validationErrors = getValidationErrors()

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Main Form */}
      <div className="lg:col-span-2">
        {/* Validation Summary */}
        <div className="mb-6">
          <FormValidationSummary 
            errors={validationErrors}
            isValid={isFormValid && totalAmount > 0}
          />
        </div>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Step 1: Invoice Details */}
            <Card className="card-professional border-0">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-indonesian-navy dark:text-white">
                  <div className="w-8 h-8 bg-indonesian-navy rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 text-white" />
                  </div>
                  Detail Invoice
                  <Badge variant="outline" className="ml-auto text-xs bg-indonesian-gold/10 text-indonesian-navy border-indonesian-gold/30">
                    Langkah 1
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="invoice_number"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nomor Invoice</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            readOnly 
                            className="bg-indonesian-gold/5 border-indonesian-gold/20 font-mono" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="issue_date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tanggal Terbit</FormLabel>
                          <FormControl>
                            <DatePicker 
                              date={field.value}
                              onSelect={field.onChange}
                              placeholder="Pilih tanggal terbit"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="due_date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tanggal Jatuh Tempo</FormLabel>
                          <FormControl>
                            <DatePicker 
                              date={field.value}
                              onSelect={field.onChange}
                              placeholder="Pilih tanggal jatuh tempo"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Step 2: Client Information */}
            <Card className="card-professional border-0">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-indonesian-navy dark:text-white">
                  <div className="w-8 h-8 bg-indonesian-navy rounded-lg flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  Informasi Klien
                  <Badge variant="outline" className="ml-auto text-xs bg-indonesian-gold/10 text-indonesian-navy border-indonesian-gold/30">
                    Langkah 2
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="client"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <ClientCombobox
                          value={field.value}
                          onValueChange={field.onChange}
                          userId={userId}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Step 3: Line Items */}
            <Card className="card-professional border-0">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-indonesian-navy dark:text-white">
                  <div className="w-8 h-8 bg-indonesian-navy rounded-lg flex items-center justify-center">
                    <ShoppingCart className="w-4 h-4 text-white" />
                  </div>
                  Item & Layanan
                  <Badge variant="outline" className="ml-auto text-xs bg-indonesian-gold/10 text-indonesian-navy border-indonesian-gold/30">
                    Langkah 3
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="line_items"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <LineItemsTable
                          items={field.value}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Notes */}
            <Card className="card-professional border-0">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-indonesian-navy dark:text-white">
                  <div className="w-8 h-8 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                    <StickyNote className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  </div>
                  Catatan Tambahan
                  <Badge variant="outline" className="ml-auto text-xs bg-gray-100 text-gray-600 border-gray-300">
                    Opsional
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder="Tambahkan catatan untuk invoice ini..."
                          rows={3}
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Step 4: Template Selection */}
            <Card className="card-professional border-0">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-indonesian-navy dark:text-white">
                  <div className="w-8 h-8 bg-indonesian-navy rounded-lg flex items-center justify-center">
                    <Palette className="w-4 h-4 text-white" />
                  </div>
                  Template Design
                  <Badge variant="outline" className="ml-auto text-xs bg-indonesian-gold/10 text-indonesian-navy border-indonesian-gold/30">
                    Langkah 4
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <TemplateSelector
                  selectedTemplate={selectedTemplate}
                  onTemplateSelect={setSelectedTemplate}
                  userSubscriptionTier={userTier}
                  onUpgradeClick={() => {
                    toast({
                      title: "Upgrade ke Premium",
                      description: "Fitur upgrade premium akan segera hadir!",
                    })
                  }}
                />
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <Card className="card-professional border-0 bg-gradient-to-r from-indonesian-gold/5 to-indonesian-navy/5">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button 
                    type="submit" 
                    disabled={isLoading || validationErrors.filter(e => e.type === 'error').length > 0}
                    size="lg"
                    className="bg-indonesian-gold hover:bg-indonesian-gold/90 text-indonesian-navy flex items-center gap-2 font-semibold"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-indonesian-navy/20 border-t-indonesian-navy rounded-full animate-spin" />
                        Menyimpan...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Simpan sebagai Draft
                      </>
                    )}
                  </Button>
                  
                  {savedInvoiceId && (
                    <PDFDownloadButton 
                      invoiceId={savedInvoiceId}
                      invoiceNumber={invoiceNumber}
                      templateId={selectedTemplate}
                      variant="outline"
                      size="lg"
                    />
                  )}

                  <Button 
                    type="button" 
                    variant="ghost"
                    size="lg"
                    onClick={() => router.push('/dashboard')}
                    disabled={isLoading}
                  >
                    {savedInvoiceId ? 'Kembali ke Dashboard' : 'Batal'}
                  </Button>
                </div>
                
                {/* Form Status */}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    {savedInvoiceId ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-indonesian-green" />
                        <span>Invoice tersimpan</span>
                      </>
                    ) : (
                      <>
                        <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
                        <span>Belum tersimpan</span>
                      </>
                    )}
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    {isFormValid && totalAmount > 0 ? (
                      <span className="text-indonesian-green">✓ Siap disimpan</span>
                    ) : (
                      <span className="text-orange-600 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Perlu diperbaiki
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </form>
        </Form>
      </div>

      {/* Live Preview Sidebar */}
      <div className="lg:col-span-1">
        <div className="sticky top-24">
          <Card className="card-professional border-0">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-indonesian-navy dark:text-white">
                <div className="w-8 h-8 bg-indonesian-green rounded-lg flex items-center justify-center">
                  <Calculator className="w-4 h-4 text-white" />
                </div>
                Ringkasan Invoice
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Invoice Summary */}
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Nomor Invoice:</span>
                  <span className="font-mono text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                    {invoiceNumber || 'Generating...'}
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Item:</span>
                  <span className="font-medium">
                    {watchedLineItems?.filter(item => item.description).length || 0} item
                  </span>
                </div>
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span className="font-medium">{formatCurrency(subtotal)}</span>
                </div>

                <div className="flex justify-between text-sm items-center">
                  <div className="flex items-center gap-2">
                    <span>PPN ({watchedTaxPercentage || 0}%):</span>
                    {watchedTaxPercentage === 11 && (
                      <Badge variant="outline" className="text-xs bg-indonesian-green/10 text-indonesian-green border-indonesian-green/30">
                        Standar
                      </Badge>
                    )}
                  </div>
                  <div className="text-right">
                    <FormField
                      control={form.control}
                      name="tax_percentage"
                      render={({ field }) => (
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            className="w-16 h-7 text-xs text-right"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                          />
                          <span className="text-xs">%</span>
                        </div>
                      )}
                    />
                  </div>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span>Pajak:</span>
                  <span className="font-medium">{formatCurrency(taxAmount)}</span>
                </div>

                <div className="flex justify-between text-lg font-bold border-t pt-2 text-indonesian-navy dark:text-white">
                  <span>Total:</span>
                  <span className="text-indonesian-gold">{formatCurrency(totalAmount)}</span>
                </div>
              </div>

              {/* Quick Tax Buttons */}
              <div className="border-t pt-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Pajak Cepat:</p>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-xs h-8"
                    onClick={() => form.setValue('tax_percentage', 0)}
                  >
                    0%
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-xs h-8"
                    onClick={() => form.setValue('tax_percentage', 10)}
                  >
                    10%
                  </Button>
                  <Button
                    type="button"
                    variant={watchedTaxPercentage === 11 ? "default" : "outline"}
                    size="sm"
                    className="text-xs h-8"
                    onClick={() => form.setValue('tax_percentage', 11)}
                  >
                    11%
                  </Button>
                </div>
              </div>

              {/* Status Indicator */}
              <div className="border-t pt-4">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
                  <span className="text-gray-600 dark:text-gray-400">
                    {savedInvoiceId ? 'Tersimpan sebagai draft' : 'Belum tersimpan'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}