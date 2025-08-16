'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Crown } from 'lucide-react'
import { TemplateId, InvoiceTemplate } from '@/types/invoice-template'

interface TemplatePreviewProps {
  template: InvoiceTemplate
  isSelected?: boolean
  onClick?: () => void
  showDetails?: boolean
  className?: string
}

export function TemplatePreview({
  template,
  isSelected = false,
  onClick,
  showDetails = true,
  className = ''
}: TemplatePreviewProps) {
  return (
    <Card
      className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
        isSelected 
          ? 'ring-2 ring-indonesian-navy border-indonesian-navy' 
          : 'hover:border-indonesian-navy/50'
      } ${className}`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        {/* Template Visual Preview */}
        <div className="relative mb-3 bg-white border rounded-lg p-4 h-40 overflow-hidden">
          <TemplateVisualPreview template={template} />
          
          {template.is_premium && (
            <Badge className="absolute top-2 right-2 bg-indonesian-gold text-white">
              <Crown className="h-3 w-3 mr-1" />
              Premium
            </Badge>
          )}
          
          {isSelected && (
            <div className="absolute top-2 left-2 w-5 h-5 bg-indonesian-navy rounded-full flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full" />
            </div>
          )}
        </div>

        {showDetails && (
          <>
            <h3 className="font-semibold text-indonesian-navy mb-1">
              {template.name}
            </h3>
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
              {template.description}
            </p>
            
            {/* Color Scheme */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs text-gray-500">Colors:</span>
              <div className="flex gap-1">
                <div 
                  className="w-4 h-4 rounded-full border border-gray-200"
                  style={{ backgroundColor: template.color_scheme.primary }}
                  title="Primary"
                />
                <div 
                  className="w-4 h-4 rounded-full border border-gray-200"
                  style={{ backgroundColor: template.color_scheme.secondary }}
                  title="Secondary"
                />
                <div 
                  className="w-4 h-4 rounded-full border border-gray-200"
                  style={{ backgroundColor: template.color_scheme.accent }}
                  title="Accent"
                />
              </div>
            </div>
            
            {/* Style Info */}
            <div className="text-xs text-gray-500 space-y-1">
              <div>Header: {template.layout_config.header_style}</div>
              <div>Table: {template.layout_config.table_style}</div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

interface TemplateVisualPreviewProps {
  template: InvoiceTemplate
}

function TemplateVisualPreview({ template }: TemplateVisualPreviewProps) {
  const { color_scheme, layout_config } = template
  
  return (
    <div className="w-full h-full text-xs">
      {/* Header */}
      <div 
        className={`flex justify-between items-center mb-2 p-2 rounded ${
          layout_config.header_style === 'corporate' ? 'border-b-2' : ''
        }`}
        style={{ 
          borderBottomColor: layout_config.header_style === 'corporate' ? color_scheme.primary : 'transparent',
          backgroundColor: layout_config.header_style === 'executive' ? color_scheme.primary + '10' : 'transparent'
        }}
      >
        <div>
          <div 
            className="font-bold text-xs mb-1"
            style={{ color: color_scheme.primary }}
          >
            Company Name
          </div>
          <div className="text-gray-500 text-xs">Address & Phone</div>
        </div>
        {template.id !== 'minimal' && (
          <div 
            className="w-8 h-8 rounded border"
            style={{ backgroundColor: color_scheme.secondary + '20' }}
          />
        )}
      </div>

      {/* Invoice Title */}
      <div 
        className={`font-bold mb-2 ${
          layout_config.header_style === 'startup' ? 'text-left' : 'text-right'
        }`}
        style={{ color: color_scheme.primary }}
      >
        INVOICE
      </div>

      {/* Client Section */}
      <div 
        className="p-2 mb-2 rounded text-xs"
        style={{ 
          backgroundColor: template.layout_config.table_style === 'premium' 
            ? color_scheme.accent + '15' 
            : '#f9fafb',
          borderLeft: template.layout_config.table_style === 'premium' 
            ? `3px solid ${color_scheme.accent}` 
            : 'none'
        }}
      >
        <div className="font-medium" style={{ color: color_scheme.primary }}>Bill To:</div>
        <div className="text-gray-600">Client Name</div>
        <div className="text-gray-500">Client Address</div>
      </div>

      {/* Table Preview */}
      <div className="space-y-1">
        {/* Header */}
        <div 
          className={`grid grid-cols-4 gap-1 p-1 text-xs ${
            layout_config.table_style === 'bordered' ? 'border' : ''
          }`}
          style={{ 
            backgroundColor: layout_config.table_style === 'bordered' ? color_scheme.primary : color_scheme.primary + '08',
            color: layout_config.table_style === 'bordered' ? '#ffffff' : color_scheme.primary,
            borderColor: layout_config.table_style === 'bordered' ? color_scheme.primary : 'transparent'
          }}
        >
          <div>Item</div>
          <div className="text-right">Qty</div>
          <div className="text-right">Price</div>
          <div className="text-right">Total</div>
        </div>
        
        {/* Sample Row */}
        <div 
          className={`grid grid-cols-4 gap-1 p-1 text-xs border-b ${
            layout_config.table_style === 'bordered' ? 'border-l border-r' : ''
          }`}
          style={{ 
            borderColor: layout_config.table_style === 'bordered' ? color_scheme.primary : color_scheme.secondary + '30'
          }}
        >
          <div className="text-gray-700">Service Item</div>
          <div className="text-right text-gray-600">1</div>
          <div className="text-right text-gray-600">$100</div>
          <div className="text-right text-gray-700">$100</div>
        </div>
      </div>

      {/* Total */}
      <div className="flex justify-end mt-1">
        <div 
          className="text-right p-1 rounded text-xs"
          style={{ 
            backgroundColor: template.layout_config.table_style === 'premium' 
              ? color_scheme.primary + '05' 
              : '#f9fafb'
          }}
        >
          <div className="font-bold" style={{ color: color_scheme.primary }}>
            Total: $100.00
          </div>
        </div>
      </div>
    </div>
  )
}

// Grid component for showing multiple template previews
export function TemplatePreviewGrid({
  templates,
  selectedTemplateId,
  onTemplateSelect,
  className = ''
}: {
  templates: InvoiceTemplate[]
  selectedTemplateId: TemplateId
  onTemplateSelect: (templateId: TemplateId) => void
  className?: string
}) {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`}>
      {templates.map((template) => (
        <TemplatePreview
          key={template.id}
          template={template}
          isSelected={selectedTemplateId === template.id}
          onClick={() => onTemplateSelect(template.id)}
        />
      ))}
    </div>
  )
}