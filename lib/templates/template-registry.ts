import { InvoiceTemplate, TemplateId } from '@/types/invoice-template'

// Default template configurations matching the database schema
export const DEFAULT_TEMPLATES: Record<TemplateId, InvoiceTemplate> = {
  classic: {
    id: 'classic',
    name: 'Classic Indonesian',
    description: 'Traditional Indonesian business styling with navy, gold, and green colors',
    is_premium: false,
    color_scheme: {
      primary: '#1e3a8a',
      secondary: '#d97706',
      accent: '#059669',
      text: '#1f2937'
    },
    layout_config: {
      header_style: 'traditional',
      table_style: 'bordered',
      footer_style: 'centered'
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  
  modern: {
    id: 'modern',
    name: 'Modern Minimalist',
    description: 'Clean, contemporary design with geometric elements',
    is_premium: true,
    color_scheme: {
      primary: '#1e3a8a',
      secondary: '#6b7280',
      accent: '#3b82f6',
      text: '#111827'
    },
    layout_config: {
      header_style: 'minimal',
      table_style: 'clean',
      footer_style: 'minimal'
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  
  elegant: {
    id: 'elegant',
    name: 'Elegant Corporate',
    description: 'Sophisticated business styling with premium gold accents',
    is_premium: true,
    color_scheme: {
      primary: '#1e3a8a',
      secondary: '#f59e0b',
      accent: '#8b5cf6',
      text: '#1f2937'
    },
    layout_config: {
      header_style: 'executive',
      table_style: 'premium',
      footer_style: 'elegant'
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  
  minimal: {
    id: 'minimal',
    name: 'Startup Fresh',
    description: 'Vibrant and modern layout with Indonesian flag-inspired colors',
    is_premium: true,
    color_scheme: {
      primary: '#dc2626',
      secondary: '#ffffff',
      accent: '#1e3a8a',
      text: '#1f2937'
    },
    layout_config: {
      header_style: 'startup',
      table_style: 'modern',
      footer_style: 'compact'
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  
  corporate: {
    id: 'corporate',
    name: 'Enterprise Professional',
    description: 'Corporate-grade template with advanced layouts',
    is_premium: true,
    color_scheme: {
      primary: '#374151',
      secondary: '#1e3a8a',
      accent: '#059669',
      text: '#111827'
    },
    layout_config: {
      header_style: 'corporate',
      table_style: 'enterprise',
      footer_style: 'professional'
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
}

// Helper functions
export function getTemplate(templateId: TemplateId): InvoiceTemplate {
  return DEFAULT_TEMPLATES[templateId]
}

export function getAvailableTemplates(isPremium: boolean): InvoiceTemplate[] {
  const templates = Object.values(DEFAULT_TEMPLATES)
  
  if (isPremium) {
    return templates
  } else {
    return templates.filter(template => !template.is_premium)
  }
}

export function isTemplateAvailable(templateId: TemplateId, isPremium: boolean): boolean {
  const template = getTemplate(templateId)
  return !template.is_premium || isPremium
}