import React from 'react'
import { TemplateId } from '@/types/invoice-template'
import { getTemplate } from '@/lib/templates/template-registry'
import { ClassicTemplate } from './templates/classic-template'
import { ModernTemplate } from './templates/modern-template'
import { BaseTemplateProps } from './templates/base-template'

// For now, using the existing server template for the other styles
// We'll implement them individually in the next steps
import { ServerInvoicePDF } from './server-invoice-pdf'

interface TemplateEngineProps extends Omit<BaseTemplateProps, 'template'> {
  templateId?: TemplateId
  userSubscriptionTier?: 'free' | 'premium' | 'enterprise'
}

export const TemplateEngine: React.FC<TemplateEngineProps> = ({
  templateId = 'classic',
  userSubscriptionTier = 'free',
  invoice,
  client,
  profile,
}) => {
  // Get the template configuration
  const template = getTemplate(templateId)
  
  // Check if user has access to this template
  const hasAccess = !template.is_premium || userSubscriptionTier !== 'free'
  
  // Fallback to classic if no access
  const effectiveTemplateId = hasAccess ? templateId : 'classic'
  const effectiveTemplate = getTemplate(effectiveTemplateId)
  
  // Template component mapping
  const templateComponents = {
    classic: ClassicTemplate,
    modern: ModernTemplate,
    elegant: ClassicTemplate, // TODO: Implement ElegantTemplate
    minimal: ModernTemplate,  // TODO: Implement MinimalTemplate
    corporate: ClassicTemplate, // TODO: Implement CorporateTemplate
  }
  
  const TemplateComponent = templateComponents[effectiveTemplateId]
  
  if (!TemplateComponent) {
    // Fallback to server template for unimplemented templates
    return <ServerInvoicePDF invoice={invoice} client={client} profile={profile} />
  }
  
  return (
    <TemplateComponent
      template={effectiveTemplate}
      invoice={invoice}
      client={client}
      profile={profile}
    />
  )
}

// Helper function to get user's available templates
export function getUserAvailableTemplates(userSubscriptionTier: 'free' | 'premium' | 'enterprise' = 'free'): TemplateId[] {
  const allTemplates: TemplateId[] = ['classic', 'modern', 'elegant', 'minimal', 'corporate']
  
  if (userSubscriptionTier === 'free') {
    return ['classic']
  }
  
  return allTemplates
}

// Helper function to check if user can access template
export function canUserAccessTemplate(templateId: TemplateId, userSubscriptionTier: 'free' | 'premium' | 'enterprise' = 'free'): boolean {
  const template = getTemplate(templateId)
  return !template.is_premium || userSubscriptionTier !== 'free'
}