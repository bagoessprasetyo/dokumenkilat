import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { renderToBuffer } from '@react-pdf/renderer'
import React from 'react'
import { TemplateEngine } from '@/components/pdf/template-engine'
import { TemplateId } from '@/types/invoice-template'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const invoiceId = parseInt(params.id)
    
    if (isNaN(invoiceId)) {
      return NextResponse.json({ error: 'Invalid invoice ID' }, { status: 400 })
    }

    // Get template from query params
    const { searchParams } = new URL(request.url)
    const templateId = (searchParams.get('template') as TemplateId) || 'classic'

    // Fetch invoice with client information
    const { data: invoice, error: invoiceError } = await supabase
      .from('invoices')
      .select(`
        *,
        clients (
          id,
          name,
          address,
          email
        )
      `)
      .eq('id', invoiceId)
      .eq('user_id', user.id)
      .single()

    if (invoiceError || !invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    // Fetch user profile for company details (including subscription tier)
    const { data: profile } = await supabase
      .from('profiles')
      .select('*, subscription_tier')
      .eq('id', user.id)
      .single()

    // Prepare data for PDF
    const pdfData = {
      invoice: {
        id: invoice.id,
        invoice_number: invoice.invoice_number,
        issue_date: invoice.issue_date,
        due_date: invoice.due_date,
        status: invoice.status,
        total_amount: invoice.total_amount || 0,
        tax_amount: invoice.tax_amount || 0,
        line_items: invoice.line_items || [],
      },
      client: {
        name: invoice.clients?.name || 'Klien tidak diketahui',
        address: invoice.clients?.address || null,
        email: invoice.clients?.email || null,
      },
      profile: profile || {},
    }

    // Get user's subscription tier for template access
    const userTier = (profile?.subscription_tier as 'free' | 'premium' | 'enterprise') || 'free'
    
    try {
      const pdfBuffer = await renderToBuffer(
        React.createElement(TemplateEngine, {
          ...pdfData,
          templateId,
          userSubscriptionTier: userTier
        }) as any
      )

      // Return PDF as download
      const fileName = `Invoice-${invoice.invoice_number}.pdf`
      const buffer = Buffer.from(pdfBuffer)
      
      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${fileName}"`,
          'Content-Length': buffer.length.toString(),
        },
      })
    } catch (pdfError) {
      console.error('PDF generation error:', pdfError)
      
      // Fallback to simple text-based PDF if React-PDF fails
      const simplePDF = Buffer.from(`%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R>>endobj
4 0 obj<</Length 100>>stream
BT/Helvetica 12 Tf 50 750 Td(Invoice ${invoice.invoice_number})Tj 0 -20 Td(${pdfData.client.name})Tj 0 -20 Td(Total: Rp ${(invoice.total_amount || 0).toLocaleString('id-ID')})Tj ET
endstream endobj
xref 0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000207 00000 n 
trailer<</Size 5/Root 1 0 R>>startxref 310 %%EOF`)

      const fileName = `Invoice-${invoice.invoice_number}.pdf`
      
      return new NextResponse(simplePDF, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${fileName}"`,
          'Content-Length': simplePDF.length.toString(),
        },
      })
    }

  } catch (error) {
    console.error('Error generating PDF:', error)
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    )
  }
}