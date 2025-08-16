import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { LogoutButton } from '@/components/auth/logout-button'
import { Plus, FileText, DollarSign, Clock, Settings, TrendingUp, Users, AlertCircle, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils/format'
import { InvoiceTable } from '@/components/invoices/invoice-table'
import { UsageDashboard } from '@/components/premium/usage-dashboard'
import { SubscriptionTier } from '@/lib/subscription/subscription-manager'

export default async function Dashboard() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  // Fetch user profile including subscription tier
  const { data: profile } = await supabase
    .from('profiles')
    .select('*, subscription_tier')
    .eq('id', user.id)
    .maybeSingle()

  const userTier = (profile?.subscription_tier as SubscriptionTier) || 'free'

  // Fetch invoices with client information
  const { data: invoicesData } = await supabase
    .from('invoices')
    .select(`
      *,
      clients (
        id,
        name
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const invoices = invoicesData || []

  // Calculate statistics
  const totalInvoices = invoices.length
  const totalRevenue = invoices
    .filter(invoice => invoice.status === 'paid')
    .reduce((sum, invoice) => sum + (invoice.total_amount || 0), 0)
  
  const pendingPayments = invoices.filter(invoice => invoice.status === 'sent').length
  
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const thisMonthPaid = invoices.filter(invoice => {
    const invoiceDate = new Date(invoice.created_at)
    return invoice.status === 'paid' && 
           invoiceDate.getMonth() === currentMonth && 
           invoiceDate.getFullYear() === currentYear
  }).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 dark:from-gray-950 dark:to-slate-900">
      {/* Navigation Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 dark:bg-gray-950/80 border-b border-border/50 professional-shadow">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indonesian-navy rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-indonesian-navy dark:text-white">
                  DokumenKilat
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {profile?.company_name || 'Dashboard'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/settings">
                <Button variant="outline" size="sm">
                  <Settings className="w-4 h-4 mr-2" />
                  Pengaturan
                </Button>
              </Link>
              <Link href="/invoices/create">
                <Button className="bg-indonesian-gold hover:bg-indonesian-gold/90 text-indonesian-navy">
                  <Plus className="w-4 h-4 mr-2" />
                  Buat Invoice Baru
                </Button>
              </Link>
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-indonesian-navy dark:text-white mb-2">
            Selamat datang kembali!
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            {profile?.company_name 
              ? `Kelola invoice ${profile.company_name} dengan mudah dan profesional`
              : "Kelola invoice Anda dengan mudah dan profesional"
            }
          </p>
        </div>

        {/* Enhanced Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="card-professional border-0 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/10 dark:to-indigo-900/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-indonesian-navy dark:text-white mb-1">
                    {totalInvoices}
                  </p>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Total Invoice
                  </p>
                </div>
                <div className="w-12 h-12 bg-indonesian-navy/10 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-indonesian-navy dark:text-indonesian-gold" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-professional border-0 bg-gradient-to-br from-emerald-50 to-green-100 dark:from-emerald-900/10 dark:to-green-900/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-indonesian-green dark:text-emerald-400 mb-1">
                    {formatCurrency(totalRevenue)}
                  </p>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Pemasukan Lunas
                  </p>
                </div>
                <div className="w-12 h-12 bg-indonesian-green/10 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-indonesian-green dark:text-emerald-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-professional border-0 bg-gradient-to-br from-orange-50 to-amber-100 dark:from-orange-900/10 dark:to-amber-900/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-1">
                    {pendingPayments}
                  </p>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Tagihan Belum Dibayar
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-professional border-0 bg-gradient-to-br from-purple-50 to-violet-100 dark:from-purple-900/10 dark:to-violet-900/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                    {thisMonthPaid}
                  </p>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Lunas Bulan Ini
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="card-professional border-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-indonesian-navy dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indonesian-gold" />
                Performa Bisnis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-indonesian-green dark:text-emerald-400 mb-2">
                {formatCurrency(totalRevenue)}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Dari {invoices.filter(i => i.status === 'paid').length} invoice lunas
              </p>
            </CardContent>
          </Card>

          <Card className="card-professional border-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-indonesian-navy dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-indonesian-gold" />
                Klien Aktif
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-indonesian-navy dark:text-white mb-2">
                {new Set(invoices.map(i => i.clients?.id).filter(Boolean)).size}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Klien dengan invoice aktif
              </p>
            </CardContent>
          </Card>

          <Card className="card-professional border-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-indonesian-navy dark:text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-indonesian-gold" />
                Perlu Follow Up
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400 mb-2">
                {pendingPayments}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Invoice menunggu pembayaran
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Invoice Table */}
          <div className="lg:col-span-2">
            <Card className="card-professional border-0">
              <CardHeader className="border-b border-border/50">
                <CardTitle className="text-xl text-indonesian-navy dark:text-white">
                  Invoice Terbaru
                </CardTitle>
                <CardDescription>
                  Kelola dan pantau status invoice Anda
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {invoices.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="w-20 h-20 bg-indonesian-navy/10 rounded-full flex items-center justify-center mx-auto mb-6">
                      <FileText className="w-10 h-10 text-indonesian-navy dark:text-indonesian-gold" />
                    </div>
                    <h3 className="text-xl font-semibold text-indonesian-navy dark:text-white mb-3">
                      Belum ada invoice
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-sm mx-auto">
                      Mulai dengan membuat invoice profesional pertama Anda dalam 60 detik
                    </p>
                    <Link href="/invoices/create">
                      <Button size="lg" className="bg-indonesian-gold hover:bg-indonesian-gold/90 text-indonesian-navy">
                        <Plus className="w-5 h-5 mr-2" />
                        Buat Invoice Pertama
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="p-6">
                    <InvoiceTable invoices={invoices} />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Usage Dashboard */}
          <div className="lg:col-span-1">
            <UsageDashboard 
              userTier={userTier}
              onUpgradeClick={() => {
                // This will be handled client-side, for now just log
                console.log('Upgrade clicked')
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}