import React from 'react'
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer'
import { BaseTemplateProps, createBaseStyles, formatCurrency, formatDate } from './base-template'

const createModernStyles = (template: any) => {
  const baseStyles = createBaseStyles(template)
  
  return StyleSheet.create({
    ...baseStyles,
    
    // Modern minimal table - clean lines, no borders
    table: {
      width: 'auto',
      marginBottom: 25,
    },
    
    tableRow: {
      flexDirection: 'row',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: template.color_scheme.secondary + '30',
    },
    
    tableHeader: {
      backgroundColor: template.color_scheme.primary + '08',
      borderBottomWidth: 2,
      borderBottomColor: template.color_scheme.primary,
      marginBottom: 5,
    },
    
    tableColDescription: {
      width: '45%',
      paddingHorizontal: 0,
    },
    
    tableColQty: {
      width: '15%',
      paddingHorizontal: 8,
    },
    
    tableColPrice: {
      width: '20%',
      paddingHorizontal: 8,
    },
    
    tableColTotal: {
      width: '20%',
      paddingHorizontal: 0,
    },
    
    tableCellHeader: {
      fontSize: 9,
      fontWeight: 'bold',
      color: template.color_scheme.primary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    
    tableCell: {
      fontSize: 10,
      color: template.color_scheme.text,
      lineHeight: 1.4,
    },
    
    tableCellRight: {
      fontSize: 10,
      color: template.color_scheme.text,
      textAlign: 'right',
    },
    
    // Modern totals section - card-like appearance
    totalsSection: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginBottom: 40,
    },
    
    totalsTable: {
      width: 280,
      backgroundColor: template.color_scheme.primary + '05',
      padding: 20,
      borderRadius: 8,
    },
    
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 8,
    },
    
    totalRowFinal: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 12,
      marginTop: 8,
      paddingTop: 15,
      borderTopWidth: 1,
      borderTopColor: template.color_scheme.primary,
    },
    
    totalLabel: {
      fontSize: 11,
      color: template.color_scheme.text,
      opacity: 0.8,
    },
    
    totalValue: {
      fontSize: 11,
      color: template.color_scheme.text,
    },
    
    totalLabelFinal: {
      fontSize: 14,
      color: template.color_scheme.primary,
      fontWeight: 'bold',
    },
    
    totalValueFinal: {
      fontSize: 16,
      color: template.color_scheme.primary,
      fontWeight: 'bold',
    },
    
    // Modern minimal footer
    footer: {
      position: 'absolute',
      bottom: 30,
      left: 35,
      right: 35,
      paddingTop: 20,
      borderTopWidth: 1,
      borderTopColor: template.color_scheme.secondary + '30',
    },
    
    footerText: {
      fontSize: 8,
      color: template.color_scheme.secondary,
      textAlign: 'center',
    },
    
    // Modern notes section
    notesSection: {
      marginTop: 25,
      marginBottom: 60,
      padding: 0,
    },
    
    notesTitle: {
      fontSize: 12,
      fontWeight: 'bold',
      color: template.color_scheme.primary,
      marginBottom: 10,
    },
    
    notesText: {
      fontSize: 10,
      color: template.color_scheme.text,
      lineHeight: 1.6,
      marginBottom: 4,
    },
    
    // Modern accent elements
    accentBar: {
      width: 4,
      height: 40,
      backgroundColor: template.color_scheme.accent,
      position: 'absolute',
      left: 0,
      top: 0,
    },
    
    modernCard: {
      backgroundColor: '#ffffff',
      borderRadius: 8,
      padding: 20,
      marginBottom: 20,
      borderLeftWidth: 4,
      borderLeftColor: template.color_scheme.accent,
    },
  })
}

export const ModernTemplate: React.FC<BaseTemplateProps> = ({ template, invoice, client, profile }) => {
  const styles = createModernStyles(template)
  const subtotal = (invoice.total_amount || 0) - (invoice.tax_amount || 0)
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header with accent bar */}
        <View style={styles.accentBar} />
        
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

        {/* Invoice Information in modern card */}
        <View style={[styles.invoiceInfoSection, styles.modernCard]}>
          <View style={styles.infoColumn}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Invoice Number</Text>
              <Text style={styles.infoValue}>{invoice.invoice_number}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Issue Date</Text>
              <Text style={styles.infoValue}>{formatDate(invoice.issue_date)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Due Date</Text>
              <Text style={styles.infoValue}>{formatDate(invoice.due_date)}</Text>
            </View>
          </View>
          
          <View style={styles.infoColumn}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Status</Text>
              <Text style={styles.infoValue}>
                {invoice.status === 'draft' && 'Draft'}
                {invoice.status === 'sent' && 'Sent'}
                {invoice.status === 'paid' && 'Paid'}
                {invoice.status === 'void' && 'Cancelled'}
              </Text>
            </View>
          </View>
        </View>

        {/* Client Information */}
        <View style={styles.clientSection}>
          <Text style={styles.sectionTitle}>Bill To</Text>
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
              <Text style={styles.tableCellHeader}>Description</Text>
            </View>
            <View style={styles.tableColQty}>
              <Text style={styles.tableCellHeader}>Qty</Text>
            </View>
            <View style={styles.tableColPrice}>
              <Text style={styles.tableCellHeader}>Price</Text>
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
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalValue}>{formatCurrency(subtotal)}</Text>
            </View>
            
            {invoice.tax_amount > 0 && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Tax</Text>
                <Text style={styles.totalValue}>{formatCurrency(invoice.tax_amount)}</Text>
              </View>
            )}
            
            <View style={styles.totalRowFinal}>
              <Text style={styles.totalLabelFinal}>TOTAL</Text>
              <Text style={styles.totalValueFinal}>
                {formatCurrency(invoice.total_amount)}
              </Text>
            </View>
          </View>
        </View>

        {/* Bank Details */}
        {profile.bank_details && (
          <View style={styles.notesSection}>
            <Text style={styles.notesTitle}>Payment Information</Text>
            <Text style={styles.notesText}>
              Bank: {profile.bank_details.bank_name}
            </Text>
            <Text style={styles.notesText}>
              Account: {profile.bank_details.account_number}
            </Text>
            <Text style={styles.notesText}>
              Name: {profile.bank_details.account_holder_name}
            </Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Thank you for your business. This invoice was generated using DokumenKilat.
          </Text>
        </View>
      </Page>
    </Document>
  )
}