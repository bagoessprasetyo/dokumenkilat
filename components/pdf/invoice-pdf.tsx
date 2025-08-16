import React from 'react'
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  Font,
} from '@react-pdf/renderer'

// Register fonts for better text rendering
Font.register({
  family: 'Inter',
  fonts: [
    {
      src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyeMZs.woff2',
      fontWeight: 'normal',
    },
    {
      src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuI6fMZs.woff2',
      fontWeight: 'bold',
    },
  ],
})

// Styles
const styles = StyleSheet.create({
  page: {
    fontFamily: 'Inter',
    fontSize: 10,
    paddingTop: 35,
    paddingBottom: 65,
    paddingHorizontal: 35,
    backgroundColor: '#ffffff',
  },
  // Header section
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 30,
  },
  companySection: {
    flexDirection: 'column',
    flex: 1,
  },
  companyName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  companyDetails: {
    fontSize: 9,
    color: '#6b7280',
    lineHeight: 1.4,
  },
  logo: {
    width: 80,
    height: 80,
    objectFit: 'contain',
  },
  invoiceTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'right',
    marginBottom: 10,
  },
  
  // Invoice info section
  invoiceInfoSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  infoColumn: {
    flex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  infoLabel: {
    fontSize: 9,
    color: '#6b7280',
    width: 100,
    fontWeight: 'bold',
  },
  infoValue: {
    fontSize: 10,
    color: '#1f2937',
  },
  
  // Client section
  clientSection: {
    backgroundColor: '#f9fafb',
    padding: 15,
    borderRadius: 4,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
  },
  clientName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  clientDetails: {
    fontSize: 9,
    color: '#6b7280',
    lineHeight: 1.4,
  },
  
  // Table section
  table: {
    width: 'auto',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRightWidth: 0,
    borderBottomWidth: 0,
    marginBottom: 20,
  },
  tableRow: {
    margin: 'auto',
    flexDirection: 'row',
  },
  tableHeader: {
    backgroundColor: '#f3f4f6',
  },
  tableColHeader: {
    width: '25%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: '#e5e7eb',
    padding: 8,
  },
  tableCol: {
    width: '25%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: '#e5e7eb',
    padding: 8,
  },
  tableColDescription: {
    width: '40%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: '#e5e7eb',
    padding: 8,
  },
  tableColQty: {
    width: '15%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: '#e5e7eb',
    padding: 8,
  },
  tableColPrice: {
    width: '20%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: '#e5e7eb',
    padding: 8,
  },
  tableCellHeader: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#374151',
    textTransform: 'uppercase',
  },
  tableCell: {
    fontSize: 9,
    color: '#1f2937',
  },
  tableCellRight: {
    fontSize: 9,
    color: '#1f2937',
    textAlign: 'right',
  },
  
  // Totals section
  totalsSection: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 30,
  },
  totalsTable: {
    width: 200,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  totalRowFinal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderTopWidth: 2,
    borderTopColor: '#1f2937',
    backgroundColor: '#f9fafb',
  },
  totalLabel: {
    fontSize: 10,
    color: '#6b7280',
  },
  totalValue: {
    fontSize: 10,
    color: '#1f2937',
    fontWeight: 'bold',
  },
  totalLabelFinal: {
    fontSize: 12,
    color: '#1f2937',
    fontWeight: 'bold',
  },
  totalValueFinal: {
    fontSize: 12,
    color: '#1f2937',
    fontWeight: 'bold',
  },
  
  // Footer section
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 35,
    right: 35,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 10,
  },
  footerText: {
    fontSize: 8,
    color: '#9ca3af',
    textAlign: 'center',
  },
  
  // Notes section
  notesSection: {
    marginTop: 20,
    marginBottom: 40,
  },
  notesText: {
    fontSize: 9,
    color: '#6b7280',
    lineHeight: 1.5,
  },
})

// Type definitions
interface LineItem {
  description: string
  quantity: number
  price: number
  amount: number
}

interface ClientData {
  name: string
  address?: string | null
  email?: string | null
}

interface CompanyProfile {
  company_name?: string | null
  company_address?: string | null
  company_phone?: string | null
  company_logo_url?: string | null
  bank_details?: any
}

interface InvoicePDFProps {
  invoice: {
    id: number
    invoice_number: string
    issue_date: string
    due_date: string
    status: string
    total_amount: number
    tax_amount: number
    line_items: LineItem[]
  }
  client: ClientData
  profile: CompanyProfile
}

// Helper function to format currency in Indonesian Rupiah
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Helper function to format date in Indonesian
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

// Create the document component separately for server-side rendering
export const InvoiceDocument: React.FC<InvoicePDFProps> = ({ invoice, client, profile }) => {
  const subtotal = (invoice.total_amount || 0) - (invoice.tax_amount || 0)

  return (
    <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.companySection}>
            <Text style={styles.companyName}>
              {profile.company_name || 'DokumenKilat'}
            </Text>
            <View style={styles.companyDetails}>
              {profile.company_address && (
                <Text>{profile.company_address}</Text>
              )}
              {profile.company_phone && (
                <Text>Telp: {profile.company_phone}</Text>
              )}
            </View>
          </View>
          
          <View>
            {profile.company_logo_url && (
              <Image style={styles.logo} src={profile.company_logo_url} />
            )}
          </View>
        </View>

        <Text style={styles.invoiceTitle}>INVOICE</Text>

        {/* Invoice Information */}
        <View style={styles.invoiceInfoSection}>
          <View style={styles.infoColumn}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Nomor Invoice:</Text>
              <Text style={styles.infoValue}>{invoice.invoice_number}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Tanggal Terbit:</Text>
              <Text style={styles.infoValue}>{formatDate(invoice.issue_date)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Jatuh Tempo:</Text>
              <Text style={styles.infoValue}>{formatDate(invoice.due_date)}</Text>
            </View>
          </View>
          
          <View style={styles.infoColumn}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Status:</Text>
              <Text style={styles.infoValue}>
                {invoice.status === 'draft' && 'Draft'}
                {invoice.status === 'sent' && 'Terkirim'}
                {invoice.status === 'paid' && 'Lunas'}
                {invoice.status === 'void' && 'Batal'}
              </Text>
            </View>
          </View>
        </View>

        {/* Client Information */}
        <View style={styles.clientSection}>
          <Text style={styles.sectionTitle}>Tagih Kepada:</Text>
          <Text style={styles.clientName}>{client.name}</Text>
          <View style={styles.clientDetails}>
            {client.address && <Text>{client.address}</Text>}
            {client.email && <Text>{client.email}</Text>}
          </View>
        </View>

        {/* Line Items Table */}
        <View style={styles.table}>
          {/* Header */}
          <View style={[styles.tableRow, styles.tableHeader]}>
            <View style={styles.tableColDescription}>
              <Text style={styles.tableCellHeader}>Deskripsi</Text>
            </View>
            <View style={styles.tableColQty}>
              <Text style={styles.tableCellHeader}>Jumlah</Text>
            </View>
            <View style={styles.tableColPrice}>
              <Text style={styles.tableCellHeader}>Harga</Text>
            </View>
            <View style={styles.tableColPrice}>
              <Text style={styles.tableCellHeader}>Total</Text>
            </View>
          </View>

          {/* Rows */}
          {invoice.line_items?.map((item, index) => (
            <View style={styles.tableRow} key={index}>
              <View style={styles.tableColDescription}>
                <Text style={styles.tableCell}>{item.description}</Text>
              </View>
              <View style={styles.tableColQty}>
                <Text style={styles.tableCellRight}>{item.quantity}</Text>
              </View>
              <View style={styles.tableColPrice}>
                <Text style={styles.tableCellRight}>{formatCurrency(item.price)}</Text>
              </View>
              <View style={styles.tableColPrice}>
                <Text style={styles.tableCellRight}>{formatCurrency(item.amount)}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalsTable}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal:</Text>
              <Text style={styles.totalValue}>{formatCurrency(subtotal)}</Text>
            </View>
            
            {invoice.tax_amount > 0 && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Pajak:</Text>
                <Text style={styles.totalValue}>{formatCurrency(invoice.tax_amount)}</Text>
              </View>
            )}
            
            <View style={styles.totalRowFinal}>
              <Text style={styles.totalLabelFinal}>Total:</Text>
              <Text style={styles.totalValueFinal}>
                {formatCurrency(invoice.total_amount)}
              </Text>
            </View>
          </View>
        </View>

        {/* Bank Details */}
        {profile.bank_details && (
          <View style={styles.notesSection}>
            <Text style={styles.sectionTitle}>Informasi Pembayaran:</Text>
            <Text style={styles.notesText}>
              Bank: {profile.bank_details.bank_name}
            </Text>
            <Text style={styles.notesText}>
              No. Rekening: {profile.bank_details.account_number}
            </Text>
            <Text style={styles.notesText}>
              A.n: {profile.bank_details.account_holder_name}
            </Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Terima kasih atas kepercayaan Anda. Invoice ini dibuat menggunakan DokumenKilat.
          </Text>
        </View>
      </Page>
  )
}

// Main PDF component with Document wrapper
export const InvoicePDF: React.FC<InvoicePDFProps> = (props) => (
  <Document>
    <InvoiceDocument {...props} />
  </Document>
)