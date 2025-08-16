export type TemplateId = 'classic' | 'modern' | 'elegant' | 'minimal' | 'corporate'

export interface TemplateColorScheme {
  primary: string
  secondary: string
  accent: string
  text: string
}

export interface TemplateLayoutConfig {
  header_style: 'traditional' | 'minimal' | 'executive' | 'startup' | 'corporate'
  table_style: 'bordered' | 'clean' | 'premium' | 'modern' | 'enterprise'
  footer_style: 'centered' | 'minimal' | 'elegant' | 'compact' | 'professional'
}

export interface InvoiceTemplate {
  id: TemplateId
  name: string
  description: string
  preview_image_url?: string
  is_premium: boolean
  color_scheme: TemplateColorScheme
  layout_config: TemplateLayoutConfig
  created_at: string
  updated_at: string
}

export interface UserSubscription {
  subscription_tier: 'free' | 'premium' | 'enterprise'
  invoice_style_preference: TemplateId
  premium_features: Record<string, any>
  subscription_expires_at?: string
  subscription_started_at?: string
}