import { GoogleAuthButton } from '@/components/auth/google-auth-button'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  FileText, 
  Clock, 
  Zap, 
  Globe, 
  Users, 
  Code, 
  CheckCircle,
  TrendingUp,
  Shield,
  Smartphone,
  ArrowRight,
  Star
} from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-950 dark:via-slate-900 dark:to-indigo-950">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/80 dark:bg-gray-950/80 border-b border-border/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indonesian-navy rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-indonesian-navy dark:text-white">
                DokumenKilat
              </span>
            </div>
            <GoogleAuthButton variant="outline" size="sm" />
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 gradient-indonesian opacity-5"></div>
        <div className="container mx-auto px-4 relative">
          <div className="max-w-4xl mx-auto text-center">
            {/* Social Proof Badge */}
            <Badge variant="outline" className="mb-6 text-indonesian-navy border-indonesian-navy/30">
              <Star className="w-3 h-3 mr-1 fill-current text-indonesian-gold" />
              Dipercaya 1000+ freelancer Indonesia
            </Badge>

            <h1 className="text-6xl md:text-7xl font-bold mb-6 text-balance">
              <span className="text-indonesian-navy dark:text-white">Invoice Profesional</span>
              <br />
              <span className="text-indonesian-gold">dalam 60 Detik</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto text-balance">
              Sementara tools global seperti InvoiceNinja atau Zoho dibuat untuk semua orang, 
              <strong className="text-indonesian-navy dark:text-indonesian-gold"> DokumenKilat dibuat khusus untuk Indonesia</strong>.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <GoogleAuthButton size="lg" className="text-lg px-8 py-3">
                Mulai Gratis Sekarang
                <ArrowRight className="w-5 h-5 ml-2" />
              </GoogleAuthButton>
              <Button variant="outline" size="lg" className="text-lg px-8 py-3">
                Lihat Demo
              </Button>
            </div>

            {/* Quick Stats */}
            <div className="flex flex-col sm:flex-row gap-8 justify-center text-center mb-16">
              <div>
                <div className="text-3xl font-bold text-indonesian-navy dark:text-indonesian-gold">60 detik</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Buat invoice profesional</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-indonesian-navy dark:text-indonesian-gold">PPN 11%</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Satu klik, otomatis</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-indonesian-navy dark:text-indonesian-gold">Bank lokal</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">BCA, Mandiri, BNI, BRI</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Pillars Section */}
      <section className="py-24 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-indonesian-navy dark:text-white mb-4">
                Kenapa Beda dari yang Lain?
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                Kami bukan sekedar terjemahan tool global. Kami adalah solusi yang dirancang 
                dari awal untuk kebutuhan spesifik Indonesia.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Pillar 1: Hyper-Localization */}
              <div className="card-professional p-8 text-center group hover:scale-[1.02] transition-transform">
                <div className="w-16 h-16 bg-indonesian-gold/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-indonesian-gold/20 transition-colors">
                  <Globe className="w-8 h-8 text-indonesian-gold" />
                </div>
                <h3 className="text-2xl font-bold text-indonesian-navy dark:text-white mb-4">
                  Indonesia-First
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  Format Rupiah dengan titik (Rp 1.000.000), tanggal Indonesia (17 Agustus 2024), 
                  PPN 11% otomatis, dan daftar bank lokal.
                </p>
                <div className="space-y-2 text-sm text-left">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indonesian-green" />
                    <span>Template Kuitansi dengan area Materai</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indonesian-green" />
                    <span>Surat Jalan otomatis</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indonesian-green" />
                    <span>Integrasi QRIS (segera)</span>
                  </div>
                </div>
              </div>

              {/* Pillar 2: Radical Simplicity */}
              <div className="card-professional p-8 text-center group hover:scale-[1.02] transition-transform">
                <div className="w-16 h-16 bg-indonesian-green/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-indonesian-green/20 transition-colors">
                  <Zap className="w-8 h-8 text-indonesian-green" />
                </div>
                <h3 className="text-2xl font-bold text-indonesian-navy dark:text-white mb-4">
                  Anti-ERP
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  Tidak ada menu yang membingungkan atau istilah akuntansi. 
                  Dari login sampai PDF siap dalam 60 detik.
                </p>
                <div className="space-y-2 text-sm text-left">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indonesian-green" />
                    <span>Bahasa sederhana, bukan jargon</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indonesian-green" />
                    <span>Template terpilih, bukan 50 pilihan</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indonesian-green" />
                    <span>Mobile-first, semuanya dari HP</span>
                  </div>
                </div>
              </div>

              {/* Pillar 3: Developer-First API */}
              <div className="card-professional p-8 text-center group hover:scale-[1.02] transition-transform">
                <div className="w-16 h-16 bg-indonesian-navy/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-indonesian-navy/20 transition-colors">
                  <Code className="w-8 h-8 text-indonesian-navy dark:text-indonesian-gold" />
                </div>
                <h3 className="text-2xl font-bold text-indonesian-navy dark:text-white mb-4">
                  API untuk Developer
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  "Stripe for Documents" Indonesia. API yang mudah untuk generate 
                  invoice, receipt, dan dokumen bisnis.
                </p>
                <div className="space-y-2 text-sm text-left">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indonesian-green" />
                    <span>Recipe khusus use case Indonesia</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indonesian-green" />
                    <span>No server setup, langsung pakai</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indonesian-green" />
                    <span>Dokumentasi dalam Bahasa Indonesia</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-16 bg-indonesian-navy text-white">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-8">Dipercaya Freelancer & UMKM Indonesia</h3>
          <div className="flex flex-col sm:flex-row gap-12 justify-center items-center">
            <div>
              <div className="text-4xl font-bold text-indonesian-gold mb-2">1000+</div>
              <div className="text-indonesian-gold/80">Invoice dibuat</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-indonesian-gold mb-2">500+</div>
              <div className="text-indonesian-gold/80">Freelancer aktif</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-indonesian-gold mb-2">50+</div>
              <div className="text-indonesian-gold/80">Kota di Indonesia</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-indonesian-navy dark:text-white mb-6">
              Siap Buat Invoice Profesional?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Join 1000+ freelancer dan bisnis kecil yang sudah percaya DokumenKilat 
              untuk dokumen bisnis mereka.
            </p>
            
            <div className="card-professional p-8 max-w-md mx-auto">
              <h3 className="text-2xl font-semibold text-indonesian-navy dark:text-white mb-4">
                Mulai Gratis
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Masuk dengan Google dan buat invoice pertama dalam 60 detik
              </p>
              <GoogleAuthButton size="lg" className="w-full">
                Buat Invoice Pertama
                <ArrowRight className="w-5 h-5 ml-2" />
              </GoogleAuthButton>
              
              <div className="flex items-center justify-center gap-4 mt-6 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-indonesian-green" />
                  <span>Gratis selamanya</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-indonesian-green" />
                  <span>Tidak perlu kartu kredit</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
