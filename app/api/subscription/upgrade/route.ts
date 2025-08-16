import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { serverSubscriptionManager } from '@/lib/subscription/server-subscription-manager'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { tier, payment_method } = body

    // Validate tier
    if (!['premium', 'enterprise'].includes(tier)) {
      return NextResponse.json({ error: 'Invalid subscription tier' }, { status: 400 })
    }

    // For now, we'll simulate a successful upgrade
    // In a real app, you'd integrate with a payment processor like Stripe
    
    if (tier === 'premium') {
      const success = await serverSubscriptionManager.upgradeUserToPremium(user.id)
      
      if (success) {
        return NextResponse.json({
          success: true,
          message: 'Successfully upgraded to Premium!',
          tier: 'premium'
        })
      } else {
        return NextResponse.json({ 
          error: 'Failed to upgrade subscription' 
        }, { status: 500 })
      }
    }

    // Enterprise upgrade
    const success = await serverSubscriptionManager.updateUserSubscription(user.id, {
      subscription_tier: 'enterprise',
      subscription_started_at: new Date().toISOString(),
      subscription_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year
      premium_features: {
        upgraded_at: new Date().toISOString(),
        upgraded_from: 'free',
        payment_method,
      }
    })

    if (success) {
      return NextResponse.json({
        success: true,
        message: 'Successfully upgraded to Enterprise!',
        tier: 'enterprise'
      })
    } else {
      return NextResponse.json({ 
        error: 'Failed to upgrade subscription' 
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Error upgrading subscription:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get current subscription
    const subscription = await serverSubscriptionManager.getUserSubscription(user.id)
    
    if (!subscription) {
      return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })
    }

    return NextResponse.json(subscription)

  } catch (error) {
    console.error('Error fetching subscription:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}