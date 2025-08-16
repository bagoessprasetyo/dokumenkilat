import { createClient } from '@/lib/supabase/server'
import { TemplateId } from '@/types/invoice-template'
import { canUserAccessTemplate } from '@/components/pdf/template-engine'
import { 
  SubscriptionTier, 
  UserSubscription, 
  SUBSCRIPTION_FEATURES 
} from './subscription-manager'

export class ServerSubscriptionManager {
  async getUserSubscription(userId: string): Promise<UserSubscription | null> {
    try {
      const supabase = await createClient()
      const { data, error } = await supabase
        .from('profiles')
        .select('subscription_tier, invoice_style_preference, premium_features, subscription_expires_at, subscription_started_at')
        .eq('id', userId)
        .single()

      if (error || !data) {
        return null
      }

      return {
        subscription_tier: (data.subscription_tier as SubscriptionTier) || 'free',
        invoice_style_preference: (data.invoice_style_preference as TemplateId) || 'classic',
        premium_features: data.premium_features || {},
        subscription_expires_at: data.subscription_expires_at,
        subscription_started_at: data.subscription_started_at,
      }
    } catch (error) {
      console.error('Error fetching user subscription:', error)
      return null
    }
  }

  async updateUserSubscription(userId: string, subscription: Partial<UserSubscription>): Promise<boolean> {
    try {
      const supabase = await createClient()
      const { error } = await supabase
        .from('profiles')
        .update({
          ...subscription,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)

      return !error
    } catch (error) {
      console.error('Error updating user subscription:', error)
      return false
    }
  }

  async upgradeUserToPremium(userId: string): Promise<boolean> {
    const subscription: Partial<UserSubscription> = {
      subscription_tier: 'premium',
      subscription_started_at: new Date().toISOString(),
      subscription_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year
      premium_features: {
        upgraded_at: new Date().toISOString(),
        upgraded_from: 'free',
      }
    }

    return await this.updateUserSubscription(userId, subscription)
  }

  async hasFeatureAccess(userId: string, feature: keyof typeof SUBSCRIPTION_FEATURES.free): Promise<boolean> {
    const subscription = await this.getUserSubscription(userId)
    if (!subscription) return false

    const features = SUBSCRIPTION_FEATURES[subscription.subscription_tier]
    return features[feature] as boolean
  }

  async checkUsageLimits(userId: string): Promise<{
    invoices_this_month: number
    clients_count: number
    can_create_invoice: boolean
    can_create_client: boolean
  }> {
    const subscription = await this.getUserSubscription(userId)
    if (!subscription) {
      return {
        invoices_this_month: 0,
        clients_count: 0,
        can_create_invoice: false,
        can_create_client: false,
      }
    }

    const features = SUBSCRIPTION_FEATURES[subscription.subscription_tier]
    
    try {
      const supabase = await createClient()

      // Count invoices this month
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)

      const { count: invoicesThisMonth } = await supabase
        .from('invoices')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('created_at', startOfMonth.toISOString())

      // Count total clients
      const { count: clientsCount } = await supabase
        .from('clients')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)

      const invoices_this_month = invoicesThisMonth || 0
      const clients_count = clientsCount || 0

      return {
        invoices_this_month,
        clients_count,
        can_create_invoice: features.max_invoices_per_month === -1 || invoices_this_month < features.max_invoices_per_month,
        can_create_client: features.max_clients === -1 || clients_count < features.max_clients,
      }
    } catch (error) {
      console.error('Error checking usage limits:', error)
      return {
        invoices_this_month: 0,
        clients_count: 0,
        can_create_invoice: false,
        can_create_client: false,
      }
    }
  }

  async canAccessTemplate(userId: string, templateId: TemplateId): Promise<boolean> {
    const subscription = await this.getUserSubscription(userId)
    if (!subscription) return templateId === 'classic' // Free users only get classic

    return canUserAccessTemplate(templateId, subscription.subscription_tier)
  }

  async getRecommendedUpgrade(userId: string): Promise<{
    should_upgrade: boolean
    reason: string
    blocked_features: string[]
  }> {
    const subscription = await this.getUserSubscription(userId)
    const usage = await this.checkUsageLimits(userId)
    
    if (!subscription || subscription.subscription_tier !== 'free') {
      return {
        should_upgrade: false,
        reason: '',
        blocked_features: []
      }
    }

    const blocked_features = []
    let reason = ''

    // Check usage limits
    if (usage.invoices_this_month >= 8) { // Near limit
      blocked_features.push('Invoice limit almost reached')
      reason = 'Anda hampir mencapai limit invoice bulanan'
    }

    if (usage.clients_count >= 4) { // Near limit
      blocked_features.push('Client limit almost reached')
      reason = reason || 'Anda hampir mencapai limit klien'
    }

    // Always suggest premium templates
    blocked_features.push('Premium invoice templates')
    reason = reason || 'Unlock beautiful premium invoice templates'

    return {
      should_upgrade: blocked_features.length > 0,
      reason: reason || 'Upgrade to premium for more features',
      blocked_features
    }
  }
}

// Singleton instance for server-side use
export const serverSubscriptionManager = new ServerSubscriptionManager()