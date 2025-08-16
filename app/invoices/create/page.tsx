import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ArrowLeft, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { InvoiceForm } from '@/components/invoices/invoice-form'

export default async function CreateInvoicePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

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
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-indonesian-navy dark:text-white">
                    Buat Invoice Baru
                  </h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Invoice profesional dalam 60 detik
                  </p>
                </div>
              </div>
            </div>
            
            {/* Progress Indicator */}
            <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
              <div className="w-2 h-2 bg-indonesian-gold rounded-full"></div>
              <span>Langkah 1 dari 3: Isi Detail</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          <InvoiceForm userId={user.id} />
        </div>
      </main>
    </div>
  )
}