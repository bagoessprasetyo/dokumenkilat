import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/invoices/status-badge'
import { StatusActions } from '@/components/invoices/status-actions'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import { 
  ArrowLeft, 
  Edit, 
  Download, 
  Send, 
  FileText, 
  User, 
  Calendar, 
  Building2,
  Mail,
  MapPin,
  Calculator,
  CreditCard,
  Receipt,
  Eye
} from 'lucide-react'
import Link from 'next/link'
import { PDFDownloadButton } from '@/components/invoices/pdf-download-button'

interface InvoicePageProps {
  params: {
    id: string
  }
}

export default async function InvoicePage({ params }: InvoicePageProps) {
  const supabase = await createClient()
  
  // Check authentication
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const invoiceId = parseInt(params.id)
  
  if (isNaN(invoiceId)) {
    notFound()
  }

  // Fetch invoice with client information
  const { data: invoice, error: invoiceError } = await supabase
    .from('invoices')
    .select(`
      *,
      clients (
        id,
        name,
        address,
        email
      )
    `)
    .eq('id', invoiceId)
    .eq('user_id', user.id)
    .single()

  if (invoiceError || !invoice) {
    notFound()
  }

  // Fetch user profile for company details
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const subtotal = (invoice.total_amount || 0) - (invoice.tax_amount || 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-gray-950 dark:via-slate-900 dark:to-indigo-950/20">
      {/* Enhanced Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 dark:bg-gray-950/80 border-b border-border/50 professional-shadow">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard" className="flex items-center gap-2 hover:bg-indonesian-navy/10">
                  <ArrowLeft className="w-4 h-4" />
                  Kembali
                </Link>
              </Button>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indonesian-navy rounded-xl flex items-center justify-center">
                  <Eye className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-indonesian-navy dark:text-white">
                    Invoice {invoice.invoice_number}
                  </h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Dibuat pada {formatDate(invoice.created_at)}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <StatusBadge 
                status={invoice.status} 
                timestamps={{
                  created_at: invoice.created_at,
                  sent_at: invoice.sent_at,
                  paid_at: invoice.paid_at,
                  voided_at: invoice.voided_at
                }}
                showIcon={true}
                showTimestamp={true}
              />
              
              <div className="flex items-center gap-2">
                {invoice.status === 'draft' && (
                  <Link href={`/invoices/${invoice.id}/edit`}>
                    <Button variant="outline" size="sm" className="text-indonesian-navy border-indonesian-navy/30 hover:bg-indonesian-navy/5">
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  </Link>
                )}
                
                <PDFDownloadButton 
                  invoiceId={invoice.id}
                  invoiceNumber={invoice.invoice_number}
                  variant="outline"
                  size="sm"
                />
                
                <StatusActions
                  invoiceId={invoice.id}
                  currentStatus={invoice.status}
                  invoiceNumber={invoice.invoice_number}
                  variant="buttons"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">

          {/* Invoice Content */}
          <Card className="card-professional border-0 mb-6">
            <CardContent className="p-8">
              {/* Company Header */}
              <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-indonesian-navy rounded-xl flex items-center justify-center">
                    <Building2 className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-indonesian-navy dark:text-white mb-2">
                      {profile?.company_name || 'DokumenKilat'}
                    </h2>
                    {profile?.company_address && (
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 mb-1">
                        <MapPin className="w-4 h-4" />
                        <span>{profile.company_address}</span>
                      </div>
                    )}
                    {profile?.company_phone && (
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <Receipt className="w-4 h-4" />
                        <span>Telp: {profile.company_phone}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="bg-gradient-to-r from-indonesian-navy to-indonesian-gold p-6 rounded-xl text-white">
                    <h1 className="text-4xl font-bold mb-2">INVOICE</h1>
                    <p className="text-sm opacity-90">Indonesia</p>
                  </div>
                </div>
              </div>

              {/* Invoice Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-0">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-indonesian-navy dark:text-white">
                      <FileText className="w-5 h-5" />
                      Informasi Invoice
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400 text-sm">Nomor Invoice:</span>
                      <Badge variant="outline" className="font-mono text-xs">
                        {invoice.invoice_number}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400 text-sm flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Tanggal Terbit:
                      </span>
                      <span className="font-medium text-sm">{formatDate(invoice.issue_date)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400 text-sm flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Jatuh Tempo:
                      </span>
                      <span className="font-medium text-sm">{formatDate(invoice.due_date)}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-0">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-indonesian-navy dark:text-white">
                      <User className="w-5 h-5" />
                      Tagih Kepada
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Building2 className="w-5 h-5 text-indonesian-green" />
                        <div>
                          <p className="font-semibold text-indonesian-navy dark:text-white">
                            {invoice.clients?.name || 'Klien tidak diketahui'}
                          </p>
                        </div>
                      </div>
                      {invoice.clients?.address && (
                        <div className="flex items-start gap-3">
                          <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {invoice.clients.address}
                          </p>
                        </div>
                      )}
                      {invoice.clients?.email && (
                        <div className="flex items-center gap-3">
                          <Mail className="w-4 h-4 text-gray-500" />
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {invoice.clients.email}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Line Items */}
              <Card className="mb-8 border-0 bg-gradient-to-br from-gray-50 to-slate-50 dark:from-gray-900/50 dark:to-slate-900/50">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-indonesian-navy dark:text-white">
                    <Receipt className="w-5 h-5" />
                    Rincian Item
                    <Badge variant="outline" className="ml-auto text-xs">
                      {invoice.line_items?.length || 0} item
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="px-4 py-3 text-left text-sm font-semibold text-indonesian-navy dark:text-white">
                            Deskripsi
                          </th>
                          <th className="px-4 py-3 text-right text-sm font-semibold text-indonesian-navy dark:text-white">
                            Jumlah
                          </th>
                          <th className="px-4 py-3 text-right text-sm font-semibold text-indonesian-navy dark:text-white">
                            Harga
                          </th>
                          <th className="px-4 py-3 text-right text-sm font-semibold text-indonesian-navy dark:text-white">
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoice.line_items?.map((item: any, index: number) => (
                          <tr key={index} className="border-b border-gray-100 dark:border-gray-800 hover:bg-white/50 dark:hover:bg-gray-800/30 transition-colors">
                            <td className="px-4 py-4 text-sm text-gray-900 dark:text-white">
                              {item.description}
                            </td>
                            <td className="px-4 py-4 text-sm text-gray-900 dark:text-white text-right">
                              <Badge variant="outline" className="text-xs">
                                {item.quantity}
                              </Badge>
                            </td>
                            <td className="px-4 py-4 text-sm text-gray-900 dark:text-white text-right font-mono">
                              {formatCurrency(item.price)}
                            </td>
                            <td className="px-4 py-4 text-sm font-semibold text-indonesian-navy dark:text-indonesian-gold text-right">
                              {formatCurrency(item.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Totals */}
              <div className="flex justify-end mb-8">
                <Card className="w-full max-w-md bg-gradient-to-br from-indonesian-gold/10 to-indonesian-navy/5 border-0">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-indonesian-navy dark:text-white">
                      <Calculator className="w-5 h-5" />
                      Total Pembayaran
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                      <span className="font-medium">{formatCurrency(subtotal)}</span>
                    </div>
                    
                    {invoice.tax_amount > 0 && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600 dark:text-gray-400 flex items-center gap-1">
                          Pajak PPN:
                          <Badge variant="outline" className="text-xs">
                            {Math.round((invoice.tax_amount / subtotal) * 100)}%
                          </Badge>
                        </span>
                        <span className="font-medium">{formatCurrency(invoice.tax_amount)}</span>
                      </div>
                    )}
                    
                    <div className="flex justify-between items-center text-xl font-bold border-t pt-3 border-gray-200 dark:border-gray-600 text-indonesian-navy dark:text-white">
                      <span>Total:</span>
                      <span className="text-indonesian-gold">{formatCurrency(invoice.total_amount)}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Payment Information */}
              {profile?.bank_details && (
                <Card className="bg-gradient-to-r from-indonesian-navy/5 to-indonesian-gold/5 border-0">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-indonesian-navy dark:text-white">
                      <CreditCard className="w-5 h-5" />
                      Informasi Pembayaran
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600 dark:text-gray-400 block mb-1">Bank:</span>
                        <span className="font-semibold text-indonesian-navy dark:text-white">
                          {profile.bank_details.bank_name}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600 dark:text-gray-400 block mb-1">No. Rekening:</span>
                        <span className="font-mono font-semibold text-indonesian-navy dark:text-white">
                          {profile.bank_details.account_number}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600 dark:text-gray-400 block mb-1">A.n:</span>
                        <span className="font-semibold text-indonesian-navy dark:text-white">
                          {profile.bank_details.account_holder_name}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}