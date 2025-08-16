'use client'

import { useState, useEffect } from 'react'
import { Check, ChevronsUpDown, Plus, User, Mail, MapPin, Building2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { createClient } from '@/lib/supabase/client'
import { ClientData } from '@/lib/validations/invoice'

interface Client {
  id: number
  name: string
  address: string | null
  email: string | null
}

interface ClientComboboxProps {
  value: ClientData
  onValueChange: (client: ClientData) => void
  userId: string
}

export function ClientCombobox({ value, onValueChange, userId }: ClientComboboxProps) {
  const [open, setOpen] = useState(false)
  const [clients, setClients] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showNewClientForm, setShowNewClientForm] = useState(false)
  const supabase = createClient()

  // Load existing clients
  useEffect(() => {
    async function loadClients() {
      setIsLoading(true)
      try {
        const { data, error } = await supabase
          .from('clients')
          .select('*')
          .eq('user_id', userId)
          .order('name')

        if (error) {
          console.error('Error loading clients:', error)
        } else {
          setClients(data || [])
        }
      } catch (error) {
        console.error('Error loading clients:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadClients()
  }, [userId, supabase])

  const handleSelectClient = (client: Client) => {
    onValueChange({
      name: client.name,
      address: client.address || '',
      email: client.email || '',
    })
    setOpen(false)
    setShowNewClientForm(false)
  }

  const handleCreateNewClient = () => {
    setShowNewClientForm(true)
    setOpen(false)
  }

  const handleNewClientChange = (field: keyof ClientData, newValue: string) => {
    onValueChange({
      ...value,
      [field]: newValue,
    })
  }

  const selectedClient = clients.find(client => client.name === value.name)

  return (
    <div className="space-y-4">
      {/* Client Selector */}
      <div className="space-y-2">
        <Label htmlFor="client" className="text-sm font-medium">Pilih Klien</Label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-between h-12 px-4 hover:bg-indonesian-navy/5"
            >
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-gray-500" />
                <span className={cn(
                  "text-left",
                  !value.name && "text-gray-500"
                )}>
                  {value.name || "Pilih klien atau buat baru..."}
                </span>
              </div>
              <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" align="start">
            <Command>
              <CommandInput placeholder="Cari klien..." className="h-9" />
              <CommandList>
                <CommandEmpty>
                  <div className="py-6 text-center">
                    <User className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Klien tidak ditemukan</p>
                    <p className="text-xs text-gray-400">Buat klien baru untuk melanjutkan</p>
                  </div>
                </CommandEmpty>
                
                {clients.length > 0 && (
                  <CommandGroup heading={`${clients.length} Klien Tersimpan`}>
                    {clients.map((client) => (
                      <CommandItem
                        key={client.id}
                        value={client.name}
                        onSelect={() => handleSelectClient(client)}
                        className="px-3 py-2"
                      >
                        <Check
                          className={cn(
                            "mr-3 h-4 w-4",
                            selectedClient?.id === client.id ? "opacity-100 text-indonesian-green" : "opacity-0"
                          )}
                        />
                        <div className="flex flex-col flex-1">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-gray-400" />
                            <span className="font-medium">{client.name}</span>
                          </div>
                          {client.email && (
                            <div className="flex items-center gap-2 mt-1">
                              <Mail className="w-3 h-3 text-gray-400" />
                              <span className="text-xs text-gray-500">{client.email}</span>
                            </div>
                          )}
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
                
                <CommandGroup>
                  <CommandItem 
                    onSelect={handleCreateNewClient}
                    className="px-3 py-2 text-indonesian-navy"
                  >
                    <Plus className="mr-3 h-4 w-4" />
                    <span className="font-medium">Buat klien baru</span>
                  </CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* Client Details Form */}
      {(showNewClientForm || value.name) && (
        <Card className="card-professional border-0 bg-gradient-to-br from-blue-50/30 to-indigo-50/20 dark:from-blue-950/20 dark:to-indigo-950/10">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2 text-indonesian-navy dark:text-white">
              <User className="w-4 h-4" />
              Detail Klien
              {showNewClientForm && (
                <Badge variant="outline" className="ml-auto text-xs bg-indonesian-green/10 text-indonesian-green border-indonesian-green/30">
                  Klien Baru
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="client-name" className="text-sm font-medium flex items-center gap-2">
                  <Building2 className="w-3 h-3" />
                  Nama Klien *
                </Label>
                <Input
                  id="client-name"
                  value={value.name}
                  onChange={(e) => handleNewClientChange('name', e.target.value)}
                  placeholder="PT. Contoh Perusahaan"
                  className="h-10"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="client-email" className="text-sm font-medium flex items-center gap-2">
                  <Mail className="w-3 h-3" />
                  Email
                </Label>
                <Input
                  id="client-email"
                  type="email"
                  value={value.email}
                  onChange={(e) => handleNewClientChange('email', e.target.value)}
                  placeholder="kontak@perusahaan.com"
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="client-address" className="text-sm font-medium flex items-center gap-2">
                <MapPin className="w-3 h-3" />
                Alamat
              </Label>
              <Textarea
                id="client-address"
                value={value.address}
                onChange={(e) => handleNewClientChange('address', e.target.value)}
                placeholder="Jl. Contoh No. 123&#10;Jakarta Selatan 12345"
                rows={3}
                className="resize-none"
              />
            </div>

            {showNewClientForm && (
              <div className="flex gap-2 pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setShowNewClientForm(false)
                    onValueChange({ name: '', address: '', email: '' })
                  }}
                  className="h-8 text-xs"
                >
                  Batal
                </Button>
                <Badge variant="outline" className="text-xs bg-gray-50 text-gray-600 border-gray-300">
                  Klien akan tersimpan otomatis
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}