import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'void'

interface StatusUpdateRequest {
  status: InvoiceStatus
  reason?: string
  payment_date?: string
  payment_method?: string
}

// Define valid status transitions
const VALID_TRANSITIONS: Record<InvoiceStatus, InvoiceStatus[]> = {
  draft: ['sent', 'void'],
  sent: ['paid', 'void'],
  paid: ['void'], // Can void paid invoices for refunds/cancellations
  void: [], // Void is terminal - no transitions allowed
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const invoiceId = parseInt(params.id)
    
    if (isNaN(invoiceId)) {
      return NextResponse.json({ error: 'Invalid invoice ID' }, { status: 400 })
    }

    // Parse request body
    const body: StatusUpdateRequest = await request.json()
    
    if (!body.status || !['draft', 'sent', 'paid', 'void'].includes(body.status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    // Get current invoice to validate ownership and current status
    const { data: invoice, error: fetchError } = await supabase
      .from('invoices')
      .select('id, status, user_id')
      .eq('id', invoiceId)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    const currentStatus = invoice.status as InvoiceStatus
    const newStatus = body.status

    // Check if transition is valid
    if (!VALID_TRANSITIONS[currentStatus].includes(newStatus)) {
      return NextResponse.json({
        error: `Invalid status transition from ${currentStatus} to ${newStatus}`,
        details: `Valid transitions from ${currentStatus}: ${VALID_TRANSITIONS[currentStatus].join(', ')}`
      }, { status: 400 })
    }

    // Prepare update data
    const updateData: any = {
      status: newStatus,
      updated_at: new Date().toISOString(),
    }

    // For now, just update the status until the database migration is applied
    // TODO: Add timestamp tracking after running the migration
    // if (newStatus === 'paid') {
    //   updateData.paid_at = body.payment_date || new Date().toISOString()
    //   if (body.payment_method) {
    //     updateData.payment_method = body.payment_method
    //   }
    // }

    // if (newStatus === 'sent') {
    //   updateData.sent_at = new Date().toISOString()
    // }

    // if (newStatus === 'void') {
    //   updateData.void_reason = body.reason || null
    //   updateData.voided_at = new Date().toISOString()
    // }

    // Update the invoice status
    const { data: updatedInvoice, error: updateError } = await supabase
      .from('invoices')
      .update(updateData)
      .eq('id', invoiceId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating invoice status:', updateError)
      return NextResponse.json({ error: 'Failed to update status' }, { status: 500 })
    }

    // Return success response
    return NextResponse.json({
      success: true,
      invoice: updatedInvoice,
      message: getStatusUpdateMessage(currentStatus, newStatus)
    })

  } catch (error) {
    console.error('Error in status update API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function getStatusUpdateMessage(from: InvoiceStatus, to: InvoiceStatus): string {
  const messages = {
    'draft-sent': 'Invoice berhasil dikirim',
    'draft-void': 'Invoice draft berhasil dibatalkan',
    'sent-paid': 'Invoice berhasil ditandai sebagai lunas',
    'sent-void': 'Invoice berhasil dibatalkan',
    'paid-void': 'Invoice lunas berhasil dibatalkan'
  }
  
  return messages[`${from}-${to}` as keyof typeof messages] || 'Status invoice berhasil diperbarui'
}