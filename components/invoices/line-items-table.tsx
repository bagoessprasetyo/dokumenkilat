'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trash2, Plus, ShoppingCart, Hash, DollarSign, Calculator } from 'lucide-react'
import { LineItem, defaultLineItem } from '@/lib/validations/invoice'
import { formatCurrencyInput, parseCurrency } from '@/lib/utils/invoice'
import { formatCurrency as displayCurrency } from '@/lib/utils/format'

interface LineItemsTableProps {
  items: LineItem[]
  onChange: (items: LineItem[]) => void
}

export function LineItemsTable({ items, onChange }: LineItemsTableProps) {
  const [editingPrices, setEditingPrices] = useState<{ [key: number]: string }>({})

  const updateItem = (index: number, field: keyof LineItem, value: string | number) => {
    const newItems = [...items]
    newItems[index] = {
      ...newItems[index],
      [field]: value,
    }

    // Recalculate amount when quantity or price changes
    if (field === 'quantity' || field === 'price') {
      const quantity = field === 'quantity' ? Number(value) : newItems[index].quantity
      const price = field === 'price' ? Number(value) : newItems[index].price
      newItems[index].amount = quantity * price
    }

    onChange(newItems)
  }

  const handlePriceChange = (index: number, value: string) => {
    // Store the formatted input value for display
    setEditingPrices(prev => ({ ...prev, [index]: value }))
    
    // Parse and update the actual numeric value
    const numericValue = parseCurrency(value)
    updateItem(index, 'price', numericValue)
  }

  const handlePriceBlur = (index: number) => {
    // Clear the editing state when focus is lost
    setEditingPrices(prev => {
      const newState = { ...prev }
      delete newState[index]
      return newState
    })
  }

  const addItem = () => {
    onChange([...items, { ...defaultLineItem } as LineItem])
  }

  const removeItem = (index: number) => {
    if (items.length > 1) {
      const newItems = items.filter((_, i) => i !== index)
      onChange(newItems)
    }
  }

  const getSubtotal = () => {
    return items.reduce((sum, item) => sum + (item.amount || 0), 0)
  }

  return (
    <div className="space-y-6">
      {/* Header with Add Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-indonesian-navy" />
          <h3 className="text-lg font-semibold text-indonesian-navy dark:text-white">Item & Layanan</h3>
          <Badge variant="outline" className="text-xs bg-indonesian-gold/10 text-indonesian-navy border-indonesian-gold/30">
            {items.filter(item => item.description).length} item
          </Badge>
        </div>
        <Button 
          type="button" 
          onClick={addItem} 
          size="sm"
          variant="outline"
          className="text-indonesian-navy border-indonesian-navy/30 hover:bg-indonesian-navy/5"
        >
          <Plus className="w-4 h-4 mr-2" />
          Tambah Item
        </Button>
      </div>

      {/* Item Cards for Mobile, Table for Desktop */}
      <div className="space-y-4">
        {/* Mobile View */}
        <div className="md:hidden space-y-4">
          {items.map((item, index) => (
            <Card key={index} className="card-professional border-0">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    Item #{index + 1}
                  </Badge>
                  {items.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(index)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                      Deskripsi
                    </label>
                    <Textarea
                      value={item.description}
                      onChange={(e) => updateItem(index, 'description', e.target.value)}
                      placeholder="Deskripsi layanan atau produk..."
                      rows={2}
                      className="resize-none"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block flex items-center gap-1">
                        <Hash className="w-3 h-3" />
                        Jumlah
                      </label>
                      <Input
                        type="number"
                        min="1"
                        max="9999"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                        className="text-center"
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />
                        Harga Satuan
                      </label>
                      <Input
                        type="text"
                        value={editingPrices[index] ?? formatCurrencyInput(item.price)}
                        onChange={(e) => handlePriceChange(index, e.target.value)}
                        onBlur={() => handlePriceBlur(index)}
                        placeholder="0"
                        className="text-right"
                      />
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-r from-indonesian-gold/10 to-indonesian-navy/5 p-3 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                        <Calculator className="w-3 h-3" />
                        Total Item
                      </span>
                      <span className="font-bold text-indonesian-navy dark:text-indonesian-gold">
                        {displayCurrency(item.amount || 0)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block">
          <Card className="card-professional border-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-indonesian-navy/5 to-indonesian-gold/5">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-indonesian-navy dark:text-white uppercase tracking-wider">
                      Deskripsi
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-indonesian-navy dark:text-white uppercase tracking-wider w-24">
                      <div className="flex items-center justify-center gap-1">
                        <Hash className="w-3 h-3" />
                        Qty
                      </div>
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-indonesian-navy dark:text-white uppercase tracking-wider w-32">
                      <div className="flex items-center justify-end gap-1">
                        <DollarSign className="w-3 h-3" />
                        Harga
                      </div>
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-indonesian-navy dark:text-white uppercase tracking-wider w-32">
                      <div className="flex items-center justify-end gap-1">
                        <Calculator className="w-3 h-3" />
                        Total
                      </div>
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-indonesian-navy dark:text-white uppercase tracking-wider w-16">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {items.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="px-4 py-4">
                        <Textarea
                          value={item.description}
                          onChange={(e) => updateItem(index, 'description', e.target.value)}
                          placeholder="Deskripsi layanan atau produk..."
                          rows={2}
                          className="min-h-[60px] resize-none border-0 bg-transparent focus:bg-white dark:focus:bg-gray-800 transition-colors"
                        />
                      </td>
                      <td className="px-4 py-4">
                        <Input
                          type="number"
                          min="1"
                          max="9999"
                          value={item.quantity}
                          onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                          className="text-center border-0 bg-gray-50 dark:bg-gray-800 focus:bg-white dark:focus:bg-gray-700 transition-colors"
                        />
                      </td>
                      <td className="px-4 py-4">
                        <Input
                          type="text"
                          value={editingPrices[index] ?? formatCurrencyInput(item.price)}
                          onChange={(e) => handlePriceChange(index, e.target.value)}
                          onBlur={() => handlePriceBlur(index)}
                          placeholder="0"
                          className="text-right border-0 bg-gray-50 dark:bg-gray-800 focus:bg-white dark:focus:bg-gray-700 transition-colors"
                        />
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-right font-semibold text-indonesian-navy dark:text-indonesian-gold">
                          {displayCurrency(item.amount || 0)}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeItem(index)}
                          disabled={items.length === 1}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 h-8 w-8 p-0 rounded-full"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>

      {/* Enhanced Subtotal */}
      <Card className="card-professional border-0 bg-gradient-to-br from-indonesian-navy/5 to-indonesian-gold/5">
        <CardContent className="p-4">
          <div className="flex justify-end">
            <div className="w-full max-w-sm space-y-3">
              <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
                <span>Total Item:</span>
                <span>{items.filter(item => item.description).length} item</span>
              </div>
              <div className="flex justify-between items-center py-3 border-t border-indonesian-navy/10">
                <span className="text-lg font-semibold text-indonesian-navy dark:text-white">
                  Subtotal:
                </span>
                <span className="text-xl font-bold text-indonesian-gold">
                  {displayCurrency(getSubtotal())}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}