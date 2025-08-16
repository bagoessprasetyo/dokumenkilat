'use client'

import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Crown, 
  Check, 
  Sparkles, 
  FileText, 
  Users, 
  TrendingUp, 
  Palette,
  Shield,
  Zap
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface UpgradeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpgradeSuccess?: () => void
}

export function UpgradeModal({ 
  open, 
  onOpenChange, 
  onUpgradeSuccess 
}: UpgradeModalProps) {
  const [loading, setLoading] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<'premium' | 'enterprise'>('premium')
  const { toast } = useToast()

  const handleUpgrade = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/subscription/upgrade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tier: selectedPlan,
          payment_method: 'demo' // In real app, integrate with payment processor
        }),
      })

      const result = await response.json()

      if (response.ok) {
        toast({
          title: "🎉 Upgrade Berhasil!",
          description: result.message,
        })
        
        onOpenChange(false)
        if (onUpgradeSuccess) {
          onUpgradeSuccess()
        }
        
        // Refresh the page to show updated features
        window.location.reload()
      } else {
        throw new Error(result.error || 'Upgrade failed')
      }
    } catch (error) {
      toast({
        title: "Upgrade Gagal",
        description: error instanceof Error ? error.message : "Terjadi kesalahan. Silakan coba lagi.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const premiumFeatures = [
    { icon: FileText, text: 'Unlimited invoices per month' },
    { icon: Users, text: 'Up to 50 clients' },
    { icon: Palette, text: '5 premium invoice templates' },
    { icon: TrendingUp, text: 'Advanced analytics dashboard' },
    { icon: Sparkles, text: 'Custom branding options' },
    { icon: Shield, text: 'Priority customer support' },
  ]

  const enterpriseFeatures = [
    { icon: Zap, text: 'Everything in Premium' },
    { icon: FileText, text: 'Unlimited invoices & clients' },
    { icon: Shield, text: 'API access for integrations' },
    { icon: TrendingUp, text: 'Advanced reporting & exports' },
    { icon: Users, text: 'Team collaboration features' },
    { icon: Crown, text: 'White-label solution' },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center">
          <DialogTitle className="flex items-center justify-center gap-2 text-2xl text-indonesian-navy">
            <Crown className="h-6 w-6 text-indonesian-gold" />
            Upgrade to Premium
          </DialogTitle>
          <DialogDescription className="text-lg mt-2">
            Unlock all premium features and create unlimited professional invoices
          </DialogDescription>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-6 mt-6">
          {/* Premium Plan */}
          <Card 
            className={`cursor-pointer transition-all ${
              selectedPlan === 'premium' 
                ? 'ring-2 ring-indonesian-gold border-indonesian-gold' 
                : 'hover:border-indonesian-gold/50'
            }`}
            onClick={() => setSelectedPlan('premium')}
          >
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <Badge className="bg-indonesian-gold text-white mb-3">
                  <Crown className="h-3 w-3 mr-1" />
                  Most Popular
                </Badge>
                <h3 className="text-2xl font-bold text-indonesian-navy mb-2">Premium</h3>
                <div className="text-3xl font-bold text-indonesian-gold mb-1">
                  Rp 299,000
                </div>
                <div className="text-gray-600 text-sm">per tahun</div>
              </div>

              <div className="space-y-3 mb-6">
                {premiumFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-indonesian-green/10 flex items-center justify-center">
                      <Check className="h-3 w-3 text-indonesian-green" />
                    </div>
                    <span className="text-sm text-gray-700">{feature.text}</span>
                  </div>
                ))}
              </div>

              {selectedPlan === 'premium' && (
                <div className="p-3 bg-indonesian-gold/10 rounded-lg border border-indonesian-gold/20">
                  <div className="text-sm font-medium text-indonesian-navy">
                    ✨ Perfect for small businesses and freelancers
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Enterprise Plan */}
          <Card 
            className={`cursor-pointer transition-all ${
              selectedPlan === 'enterprise' 
                ? 'ring-2 ring-indonesian-navy border-indonesian-navy' 
                : 'hover:border-indonesian-navy/50'
            }`}
            onClick={() => setSelectedPlan('enterprise')}
          >
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <Badge className="bg-indonesian-navy text-white mb-3">
                  <Zap className="h-3 w-3 mr-1" />
                  Full Power
                </Badge>
                <h3 className="text-2xl font-bold text-indonesian-navy mb-2">Enterprise</h3>
                <div className="text-3xl font-bold text-indonesian-navy mb-1">
                  Rp 599,000
                </div>
                <div className="text-gray-600 text-sm">per tahun</div>
              </div>

              <div className="space-y-3 mb-6">
                {enterpriseFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-indonesian-navy/10 flex items-center justify-center">
                      <Check className="h-3 w-3 text-indonesian-navy" />
                    </div>
                    <span className="text-sm text-gray-700">{feature.text}</span>
                  </div>
                ))}
              </div>

              {selectedPlan === 'enterprise' && (
                <div className="p-3 bg-indonesian-navy/10 rounded-lg border border-indonesian-navy/20">
                  <div className="text-sm font-medium text-indonesian-navy">
                    🚀 Ideal for growing companies and agencies
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mt-8">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1"
            disabled={loading}
          >
            Nanti Saja
          </Button>
          <Button
            onClick={handleUpgrade}
            disabled={loading}
            className={`flex-1 text-white ${
              selectedPlan === 'premium' 
                ? 'bg-indonesian-gold hover:bg-indonesian-gold/90' 
                : 'bg-indonesian-navy hover:bg-indonesian-navy/90'
            }`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2" />
                Processing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Upgrade to {selectedPlan === 'premium' ? 'Premium' : 'Enterprise'}
              </>
            )}
          </Button>
        </div>

        {/* Trust Indicators */}
        <div className="mt-6 pt-6 border-t text-center">
          <div className="flex items-center justify-center gap-6 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Shield className="h-4 w-4 text-indonesian-green" />
              Secure Payment
            </div>
            <div className="flex items-center gap-1">
              <Check className="h-4 w-4 text-indonesian-green" />
              30-Day Money Back
            </div>
            <div className="flex items-center gap-1">
              <Zap className="h-4 w-4 text-indonesian-green" />
              Instant Access
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Demo mode: Upgrade will be simulated for testing purposes
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}