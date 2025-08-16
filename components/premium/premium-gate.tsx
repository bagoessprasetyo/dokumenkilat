'use client'

import React, { ReactNode } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Crown, Lock, Sparkles } from 'lucide-react'
import { SubscriptionTier } from '@/lib/subscription/subscription-manager'

interface PremiumGateProps {
  children: ReactNode
  userTier: SubscriptionTier
  requiredTier: SubscriptionTier
  feature: string
  description?: string
  onUpgradeClick?: () => void
  fallbackContent?: ReactNode
  variant?: 'overlay' | 'replace' | 'badge'
  className?: string
}

const TIER_HIERARCHY = {
  free: 0,
  premium: 1,
  enterprise: 2
}

export function PremiumGate({
  children,
  userTier,
  requiredTier,
  feature,
  description,
  onUpgradeClick,
  fallbackContent,
  variant = 'overlay',
  className = ''
}: PremiumGateProps) {
  const hasAccess = TIER_HIERARCHY[userTier] >= TIER_HIERARCHY[requiredTier]
  
  if (hasAccess) {
    return <>{children}</>
  }

  // Badge variant - show premium badge next to content
  if (variant === 'badge') {
    return (
      <div className={`relative ${className}`}>
        {children}
        <Badge 
          className="absolute -top-2 -right-2 bg-indonesian-gold text-white cursor-pointer hover:bg-indonesian-gold/90"
          onClick={onUpgradeClick}
        >
          <Crown className="h-3 w-3 mr-1" />
          Premium
        </Badge>
      </div>
    )
  }

  // Replace variant - completely replace content
  if (variant === 'replace') {
    return (
      <div className={className}>
        {fallbackContent || (
          <PremiumUpgradeCard 
            feature={feature}
            description={description}
            requiredTier={requiredTier}
            onUpgradeClick={onUpgradeClick}
          />
        )}
      </div>
    )
  }

  // Overlay variant (default) - show content with overlay
  return (
    <div className={`relative ${className}`}>
      <div className="filter blur-sm pointer-events-none opacity-50">
        {children}
      </div>
      
      <div className="absolute inset-0 flex items-center justify-center bg-white/90 backdrop-blur-sm">
        <PremiumUpgradeCard 
          feature={feature}
          description={description}
          requiredTier={requiredTier}
          onUpgradeClick={onUpgradeClick}
          compact
        />
      </div>
    </div>
  )
}

interface PremiumUpgradeCardProps {
  feature: string
  description?: string
  requiredTier: SubscriptionTier
  onUpgradeClick?: () => void
  compact?: boolean
}

function PremiumUpgradeCard({ 
  feature, 
  description, 
  requiredTier, 
  onUpgradeClick,
  compact = false 
}: PremiumUpgradeCardProps) {
  const tierLabels = {
    free: 'Free',
    premium: 'Premium',
    enterprise: 'Enterprise'
  }

  const tierColors = {
    free: 'bg-gray-100 text-gray-700',
    premium: 'bg-indonesian-gold text-white',
    enterprise: 'bg-indonesian-navy text-white'
  }

  return (
    <Card className={`border-dashed border-2 border-indonesian-gold/30 ${compact ? 'max-w-sm' : 'max-w-md'}`}>
      <CardContent className={`text-center ${compact ? 'p-4' : 'p-6'}`}>
        <div className="flex items-center justify-center mb-3">
          <div className="w-12 h-12 bg-indonesian-gold/10 rounded-full flex items-center justify-center">
            <Lock className="w-6 h-6 text-indonesian-gold" />
          </div>
        </div>
        
        <div className="mb-3">
          <Badge className={`${tierColors[requiredTier]} mb-2`}>
            <Crown className="w-3 h-3 mr-1" />
            {tierLabels[requiredTier]} Feature
          </Badge>
        </div>

        <h3 className={`font-semibold text-indonesian-navy ${compact ? 'text-sm' : 'text-lg'} mb-2`}>
          {feature}
        </h3>
        
        {description && (
          <p className={`text-gray-600 ${compact ? 'text-xs' : 'text-sm'} mb-4`}>
            {description}
          </p>
        )}

        <Button
          onClick={onUpgradeClick}
          className={`bg-indonesian-gold hover:bg-indonesian-gold/90 text-white ${compact ? 'text-xs px-3 py-1' : ''}`}
          size={compact ? 'sm' : 'default'}
        >
          <Sparkles className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} mr-2`} />
          Upgrade to {tierLabels[requiredTier]}
        </Button>
      </CardContent>
    </Card>
  )
}

// Hook for checking premium access
export function usePremiumAccess(userTier: SubscriptionTier) {
  const hasFeature = (requiredTier: SubscriptionTier) => {
    return TIER_HIERARCHY[userTier] >= TIER_HIERARCHY[requiredTier]
  }

  const canAccessTemplate = (templateId: string) => {
    if (templateId === 'classic') return true
    return hasFeature('premium')
  }

  return {
    hasFeature,
    canAccessTemplate,
    isPremium: hasFeature('premium'),
    isEnterprise: hasFeature('enterprise'),
    tier: userTier
  }
}