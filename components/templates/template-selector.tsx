'use client'

import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, Crown, Palette } from 'lucide-react'
import { TemplateId } from '@/types/invoice-template'
import { DEFAULT_TEMPLATES } from '@/lib/templates/template-registry'
import { getUserAvailableTemplates, canUserAccessTemplate } from '@/components/pdf/template-engine'

interface TemplateSelectorProps {
  selectedTemplate: TemplateId
  onTemplateSelect: (templateId: TemplateId) => void
  userSubscriptionTier?: 'free' | 'premium' | 'enterprise'
  onUpgradeClick?: () => void
  className?: string
}

export function TemplateSelector({
  selectedTemplate,
  onTemplateSelect,
  userSubscriptionTier = 'free',
  onUpgradeClick,
  className = '',
}: TemplateSelectorProps) {
  const availableTemplates = getUserAvailableTemplates(userSubscriptionTier)
  
  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center gap-2 mb-4">
        <Palette className="h-5 w-5 text-indonesian-navy" />
        <h3 className="text-lg font-semibold text-indonesian-navy">Pilih Template Invoice</h3>
        {userSubscriptionTier === 'free' && (
          <Badge variant="outline" className="ml-2">
            Free Plan
          </Badge>
        )}
        {userSubscriptionTier !== 'free' && (
          <Badge className="ml-2 bg-indonesian-gold text-white">
            <Crown className="h-3 w-3 mr-1" />
            Premium
          </Badge>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.values(DEFAULT_TEMPLATES).map((template) => {
          const isAvailable = canUserAccessTemplate(template.id, userSubscriptionTier)
          const isSelected = selectedTemplate === template.id
          
          return (
            <Card
              key={template.id}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                isSelected 
                  ? 'ring-2 ring-indonesian-navy border-indonesian-navy' 
                  : 'hover:border-indonesian-navy/50'
              } ${
                !isAvailable ? 'opacity-60' : ''
              }`}
              onClick={() => {
                if (isAvailable) {
                  onTemplateSelect(template.id)
                } else if (onUpgradeClick) {
                  onUpgradeClick()
                }
              }}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-indonesian-navy">
                      {template.name}
                    </h4>
                    {template.is_premium && (
                      <Crown className="h-4 w-4 text-indonesian-gold" />
                    )}
                  </div>
                  
                  {isSelected && (
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-indonesian-navy">
                      <Check className="h-4 w-4 text-white" />
                    </div>
                  )}
                </div>
                
                <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                  {template.description}
                </p>
                
                {/* Template Preview */}
                <div className="mb-4 p-3 border rounded-lg bg-gray-50">
                  <div className="text-xs text-gray-500 mb-2">Preview Colors:</div>
                  <div className="flex gap-2">
                    <div 
                      className="w-4 h-4 rounded-full border"
                      style={{ backgroundColor: template.color_scheme.primary }}
                      title={`Primary: ${template.color_scheme.primary}`}
                    />
                    <div 
                      className="w-4 h-4 rounded-full border"
                      style={{ backgroundColor: template.color_scheme.secondary }}
                      title={`Secondary: ${template.color_scheme.secondary}`}
                    />
                    <div 
                      className="w-4 h-4 rounded-full border"
                      style={{ backgroundColor: template.color_scheme.accent }}
                      title={`Accent: ${template.color_scheme.accent}`}
                    />
                  </div>
                </div>
                
                {/* Template Features */}
                <div className="space-y-1 text-xs text-gray-500">
                  <div>Header: {template.layout_config.header_style}</div>
                  <div>Table: {template.layout_config.table_style}</div>
                  <div>Footer: {template.layout_config.footer_style}</div>
                </div>
                
                {!isAvailable && (
                  <div className="mt-4 pt-3 border-t">
                    <Button
                      size="sm"
                      className="w-full bg-indonesian-gold hover:bg-indonesian-gold/90 text-white"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (onUpgradeClick) onUpgradeClick()
                      }}
                    >
                      <Crown className="h-4 w-4 mr-2" />
                      Upgrade untuk Akses
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
      
      {userSubscriptionTier === 'free' && (
        <div className="mt-6 p-4 bg-gradient-to-r from-indonesian-gold/10 to-indonesian-navy/10 rounded-lg border border-indonesian-gold/20">
          <div className="flex items-center gap-3">
            <Crown className="h-6 w-6 text-indonesian-gold" />
            <div className="flex-1">
              <h4 className="font-semibold text-indonesian-navy mb-1">
                Unlock Premium Templates
              </h4>
              <p className="text-sm text-gray-600">
                Dapatkan akses ke 4 template premium dengan design yang lebih menarik dan professional.
              </p>
            </div>
            <Button
              onClick={onUpgradeClick}
              className="bg-indonesian-gold hover:bg-indonesian-gold/90 text-white"
            >
              <Crown className="h-4 w-4 mr-2" />
              Upgrade Now
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

// Template preview mini component for quick selection
interface TemplatePreviewProps {
  template: typeof DEFAULT_TEMPLATES[TemplateId]
  isSelected: boolean
  isAvailable: boolean
  onClick: () => void
}

export function TemplatePreview({ 
  template, 
  isSelected, 
  isAvailable, 
  onClick 
}: TemplatePreviewProps) {
  return (
    <div
      className={`relative p-3 border-2 rounded-lg cursor-pointer transition-all ${
        isSelected 
          ? 'border-indonesian-navy bg-indonesian-navy/5' 
          : 'border-gray-200 hover:border-indonesian-navy/50'
      } ${!isAvailable ? 'opacity-50' : ''}`}
      onClick={onClick}
    >
      {/* Mini template preview */}
      <div className="space-y-2">
        <div 
          className="h-3 rounded"
          style={{ backgroundColor: template.color_scheme.primary + '40' }}
        />
        <div className="flex gap-1">
          <div className="flex-1 h-2 bg-gray-200 rounded" />
          <div className="w-8 h-2 bg-gray-200 rounded" />
        </div>
        <div className="flex gap-1">
          <div className="flex-1 h-1 bg-gray-100 rounded" />
          <div className="w-6 h-1 bg-gray-100 rounded" />
        </div>
      </div>
      
      {isSelected && (
        <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-indonesian-navy flex items-center justify-center">
          <Check className="h-3 w-3 text-white" />
        </div>
      )}
      
      {template.is_premium && (
        <Crown className="absolute top-1 left-1 h-3 w-3 text-indonesian-gold" />
      )}
      
      <div className="mt-2 text-xs font-medium text-center text-indonesian-navy">
        {template.name}
      </div>
    </div>
  )
}