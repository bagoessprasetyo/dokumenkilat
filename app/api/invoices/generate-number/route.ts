import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const currentYear = new Date().getFullYear()
    
    // Find the highest invoice number for this user in the current year
    const { data: invoices, error } = await supabase
      .from('invoices')
      .select('invoice_number')
      .eq('user_id', user.id)
      .like('invoice_number', `INV-${currentYear}-%`)
      .order('invoice_number', { ascending: false })
      .limit(1)

    if (error) {
      console.error('Error fetching invoice numbers:', error)
      return NextResponse.json({ error: 'Database error' }, { status: 500 })
    }

    let nextNumber = 1

    if (invoices && invoices.length > 0) {
      const lastInvoiceNumber = invoices[0].invoice_number
      if (lastInvoiceNumber) {
        // Extract number from format INV-YYYY-NNNN
        const match = lastInvoiceNumber.match(/INV-\d{4}-(\d+)/)
        if (match) {
          nextNumber = parseInt(match[1]) + 1
        }
      }
    }

    // Format with leading zeros (4 digits)
    const paddedNumber = nextNumber.toString().padStart(4, '0')
    const invoiceNumber = `INV-${currentYear}-${paddedNumber}`

    return NextResponse.json({ invoiceNumber })
  } catch (error) {
    console.error('Error generating invoice number:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}