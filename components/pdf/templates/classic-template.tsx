import React from 'react'
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer'
import { BaseTemplateProps, createBaseStyles, formatCurrency, formatDate } from './base-template'

const createClassicStyles = (template: any) => {
  const baseStyles = createBaseStyles(template)
  
  return StyleSheet.create({
    ...baseStyles,
    
    // Classic table styling - traditional bordered table
    table: {
      width: 'auto',
      borderStyle: 'solid',
      borderWidth: 2,
      borderColor: template.color_scheme.primary,
      marginBottom: 20,
    },
    
    tableRow: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: template.color_scheme.primary,
    },
    
    tableHeader: {
      backgroundColor: template.color_scheme.primary,
      color: '#ffffff',
    },
    
    tableColDescription: {
      width: '40%',
      borderRightWidth: 1,
      borderRightColor: template.color_scheme.primary,
      padding: 10,
    },
    
    tableColQty: {
      width: '15%',
      borderRightWidth: 1,
      borderRightColor: template.color_scheme.primary,
      padding: 10,
    },
    
    tableColPrice: {
      width: '20%',
      borderRightWidth: 1,
      borderRightColor: template.color_scheme.primary,
      padding: 10,
    },
    
    tableColTotal: {
      width: '25%',
      padding: 10,
    },
    
    tableCellHeader: {
      fontSize: 10,
      fontWeight: 'bold',
      color: '#ffffff',
      textTransform: 'uppercase',
    },
    
    tableCell: {
      fontSize: 9,
      color: template.color_scheme.text,
      lineHeight: 1.3,
    },
    
    tableCellRight: {
      fontSize: 9,
      color: template.color_scheme.text,
      textAlign: 'right',
    },
    
    // Classic totals section
    totalsSection: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginBottom: 30,
    },
    
    totalsTable: {
      width: 250,
      borderWidth: 1,
      borderColor: template.color_scheme.primary,
    },
    
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderBottomWidth: 1,
      borderBottomColor: template.color_scheme.primary + '50',
    },
    
    totalRowFinal: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 10,
      paddingHorizontal: 12,
      backgroundColor: template.color_scheme.secondary + '20',
      borderTopWidth: 2,
      borderTopColor: template.color_scheme.primary,
    },
    
    totalLabel: {
      fontSize: 10,
      color: template.color_scheme.text,
      fontWeight: 'bold',
    },
    
    totalValue: {
      fontSize: 10,
      color: template.color_scheme.text,
      fontWeight: 'bold',
    },
    
    totalLabelFinal: {
      fontSize: 12,
      color: template.color_scheme.primary,
      fontWeight: 'bold',
    },
    
    totalValueFinal: {
      fontSize: 12,
      color: template.color_scheme.primary,
      fontWeight: 'bold',
    },
    
    // Classic footer
    footer: {
      position: 'absolute',
      bottom: 30,
      left: 35,
      right: 35,
      borderTopWidth: 2,
      borderTopColor: template.color_scheme.primary,
      paddingTop: 15,
      backgroundColor: template.color_scheme.secondary + '10',
      paddingHorizontal: 20,
      paddingBottom: 15,
    },
    
    footerText: {
      fontSize: 9,
      color: template.color_scheme.text,
      textAlign: 'center',
      fontWeight: 'bold',
    },
    
    // Notes section
    notesSection: {
      marginTop: 20,
      marginBottom: 50,
      backgroundColor: template.color_scheme.accent + '10',
      padding: 15,
      borderLeftWidth: 4,
      borderLeftColor: template.color_scheme.accent,
    },
    
    notesTitle: {
      fontSize: 11,
      fontWeight: 'bold',
      color: template.color_scheme.accent,
      marginBottom: 8,
    },
    
    notesText: {
      fontSize: 9,
      color: template.color_scheme.text,
      lineHeight: 1.5,
    },
  })
}

export const ClassicTemplate: React.FC<BaseTemplateProps> = ({ template, invoice, client, profile }) => {
  const styles = createClassicStyles(template)
  const subtotal = (invoice.total_amount || 0) - (invoice.tax_amount || 0)
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.companySection}>
            <Text style={styles.companyName}>
              {profile.company_name || 'DokumenKilat'}
            </Text>
            <View style={styles.companyDetails}>
              {profile.company_address && <Text>{profile.company_address}</Text>}
              {profile.company_phone && <Text>Telp: {profile.company_phone}</Text>}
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
            <View style={styles.tableColTotal}>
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
              <View style={styles.tableColTotal}>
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
              <Text style={styles.totalLabelFinal}>TOTAL:</Text>
              <Text style={styles.totalValueFinal}>
                {formatCurrency(invoice.total_amount)}
              </Text>
            </View>
          </View>
        </View>

        {/* Bank Details */}
        {profile.bank_details && (
          <View style={styles.notesSection}>
            <Text style={styles.notesTitle}>Informasi Pembayaran</Text>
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
    </Document>
  )
}