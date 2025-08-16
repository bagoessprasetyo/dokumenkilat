/**
 * Generate the next invoice number for a user
 * Format: INV-YYYY-0001 (year-based numbering)
 */
export async function generateInvoiceNumber(userId: string): Promise<string> {
  try {
    const response = await fetch('/api/invoices/generate-number')
    
    if (!response.ok) {
      throw new Error('Failed to generate invoice number')
    }
    
    const data = await response.json()
    return data.invoiceNumber
  } catch (error) {
    console.error('Error generating invoice number:', error)
    // Fallback to basic numbering if error
    const currentYear = new Date().getFullYear()
    return `INV-${currentYear}-0001`
  }
}

/**
 * Calculate invoice totals
 */
export function calculateInvoiceTotals(
  lineItems: Array<{ quantity: number; price: number }>,
  taxPercentage: number = 0
) {
  const subtotal = lineItems.reduce((sum, item) => {
    return sum + (item.quantity * item.price)
  }, 0)

  const taxAmount = subtotal * (taxPercentage / 100)
  const total = subtotal + taxAmount

  return {
    subtotal,
    taxAmount,
    total,
  }
}

/**
 * Parse currency input (remove formatting and convert to number)
 */
export function parseCurrency(value: string): number {
  // Remove currency symbols, dots for thousands, and spaces
  const cleanValue = value
    .replace(/[^\d,]/g, '') // Keep only digits and comma
    .replace(',', '.') // Replace comma with dot for decimal
  
  const parsed = parseFloat(cleanValue)
  return isNaN(parsed) ? 0 : parsed
}

/**
 * Format number as Indonesian currency input (for editing)
 */
export function formatCurrencyInput(value: number): string {
  if (value === 0) return ''
  
  // Format with Indonesian locale but without currency symbol for input
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}