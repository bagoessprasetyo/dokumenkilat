import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { InvoiceEditForm } from '@/components/invoices/invoice-edit-form'
import { ArrowLeft, FileText, Edit } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

interface InvoiceEditPageProps {
  params: {
    id: string
  }
}

export default async function InvoiceEditPage({ params }: InvoiceEditPageProps) {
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

  // Only allow editing draft invoices
  if (invoice.status !== 'draft') {
    redirect(`/invoices/${invoiceId}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-gray-950 dark:via-slate-900 dark:to-indigo-950/20">
      {/* Enhanced Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 dark:bg-gray-950/80 border-b border-border/50 professional-shadow">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/invoices/${invoiceId}`} className="flex items-center gap-2 hover:bg-indonesian-navy/10">
                  <ArrowLeft className="w-4 h-4" />
                  Kembali
                </Link>
              </Button>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indonesian-navy rounded-xl flex items-center justify-center">
                  <Edit className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-indonesian-navy dark:text-white">
                    Edit Invoice
                  </h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {invoice.invoice_number} • Ubah detail invoice
                  </p>
                </div>
              </div>
            </div>
            
            {/* Status Badge */}
            <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
              Mode Edit
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          <InvoiceEditForm userId={user.id} invoice={invoice} />
        </div>
      </main>
    </div>
  )
}