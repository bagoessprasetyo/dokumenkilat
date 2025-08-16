'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Crown, 
  FileText, 
  Users, 
  TrendingUp, 
  CheckCircle,
  AlertTriangle,
  Sparkles
} from 'lucide-react'
import { SubscriptionTier, SUBSCRIPTION_FEATURES } from '@/lib/subscription/subscription-manager'

interface UsageData {
  invoices_this_month: number
  clients_count: number
  can_create_invoice: boolean
  can_create_client: boolean
}

interface UsageDashboardProps {
  userTier: SubscriptionTier
  onUpgradeClick?: () => void
  className?: string
}

export function UsageDashboard({ 
  userTier, 
  onUpgradeClick,
  className = '' 
}: UsageDashboardProps) {
  const [usage, setUsage] = useState<UsageData>({
    invoices_this_month: 0,
    clients_count: 0,
    can_create_invoice: true,
    can_create_client: true
  })
  const [loading, setLoading] = useState(true)

  const features = SUBSCRIPTION_FEATURES[userTier]

  useEffect(() => {
    fetchUsageData()
  }, [])

  const fetchUsageData = async () => {
    try {
      const response = await fetch('/api/subscription/usage')
      if (response.ok) {
        const data = await response.json()
        setUsage(data)
      }
    } catch (error) {
      console.error('Error fetching usage data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getProgressColor = (current: number, max: number) => {
    if (max === -1) return 'bg-indonesian-green'
    const percentage = (current / max) * 100
    if (percentage >= 90) return 'bg-red-500'
    if (percentage >= 70) return 'bg-amber-500'
    return 'bg-indonesian-green'
  }

  const getProgressPercentage = (current: number, max: number) => {
    if (max === -1) return 100
    return Math.min((current / max) * 100, 100)
  }

  const tierColors = {
    free: 'text-gray-600 bg-gray-100',
    premium: 'text-white bg-indonesian-gold',
    enterprise: 'text-white bg-indonesian-navy'
  }

  const tierLabels = {
    free: 'Free Plan',
    premium: 'Premium Plan',
    enterprise: 'Enterprise Plan'
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-indonesian-navy">
            <TrendingUp className="w-5 h-5" />
            Penggunaan & Limits
          </CardTitle>
          <Badge className={tierColors[userTier]}>
            {userTier !== 'free' && <Crown className="w-3 h-3 mr-1" />}
            {tierLabels[userTier]}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Invoice Usage */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indonesian-navy" />
              <span className="font-medium text-sm">Invoice Bulan Ini</span>
            </div>
            <div className="text-sm text-gray-600">
              {usage.invoices_this_month} / {features.max_invoices_per_month === -1 ? '∞' : features.max_invoices_per_month}
            </div>
          </div>
          
          <Progress 
            value={getProgressPercentage(usage.invoices_this_month, features.max_invoices_per_month)}
            className="h-2"
          />
          
          {!usage.can_create_invoice && (
            <div className="flex items-center gap-2 text-amber-600 text-xs">
              <AlertTriangle className="w-3 h-3" />
              Limit invoice tercapai. Upgrade untuk invoice unlimited.
            </div>
          )}
        </div>

        {/* Client Usage */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-indonesian-navy" />
              <span className="font-medium text-sm">Total Klien</span>
            </div>
            <div className="text-sm text-gray-600">
              {usage.clients_count} / {features.max_clients === -1 ? '∞' : features.max_clients}
            </div>
          </div>
          
          <Progress 
            value={getProgressPercentage(usage.clients_count, features.max_clients)}
            className="h-2"
          />
          
          {!usage.can_create_client && (
            <div className="flex items-center gap-2 text-amber-600 text-xs">
              <AlertTriangle className="w-3 h-3" />
              Limit klien tercapai. Upgrade untuk klien unlimited.
            </div>
          )}
        </div>

        {/* Feature Access */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm text-indonesian-navy">Fitur yang Tersedia</h4>
          <div className="grid grid-cols-1 gap-2">
            <FeatureItem 
              label="Template Premium" 
              available={features.premium_templates}
              userTier={userTier}
            />
            <FeatureItem 
              label="Custom Branding" 
              available={features.custom_branding}
              userTier={userTier}
            />
            <FeatureItem 
              label="Analytics Dashboard" 
              available={features.analytics_dashboard}
              userTier={userTier}
            />
            <FeatureItem 
              label="API Access" 
              available={features.api_access}
              userTier={userTier}
            />
            <FeatureItem 
              label="Priority Support" 
              available={features.priority_support}
              userTier={userTier}
            />
          </div>
        </div>

        {/* Upgrade CTA */}
        {userTier === 'free' && (
          <div className="mt-6 p-4 bg-gradient-to-r from-indonesian-gold/10 to-indonesian-navy/10 rounded-lg border border-indonesian-gold/20">
            <div className="flex items-center gap-3">
              <Crown className="h-6 w-6 text-indonesian-gold" />
              <div className="flex-1">
                <h4 className="font-semibold text-indonesian-navy mb-1">
                  Unlock Premium Features
                </h4>
                <p className="text-sm text-gray-600">
                  Get unlimited invoices, premium templates, and advanced features.
                </p>
              </div>
              <Button
                onClick={onUpgradeClick}
                className="bg-indonesian-gold hover:bg-indonesian-gold/90 text-white"
                size="sm"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Upgrade
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

interface FeatureItemProps {
  label: string
  available: boolean
  userTier: SubscriptionTier
}

function FeatureItem({ label, available, userTier }: FeatureItemProps) {
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-gray-50">
      <span className="text-sm text-gray-700">{label}</span>
      {available ? (
        <CheckCircle className="w-4 h-4 text-indonesian-green" />
      ) : (
        <Badge variant="outline" className="text-xs">
          {userTier === 'free' ? 'Premium' : 'Enterprise'}
        </Badge>
      )}
    </div>
  )
}