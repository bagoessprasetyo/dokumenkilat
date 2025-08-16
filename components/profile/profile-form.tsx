'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { useToast } from '@/hooks/use-toast'
import { profileSchema, type ProfileFormData } from '@/lib/validations/profile'
import { LogoUpload } from './logo-upload'
import { createClient } from '@/lib/supabase/client'

interface ProfileFormProps {
  userId: string
  initialData: any
}

const INDONESIAN_BANKS = [
  'BCA', 'Mandiri', 'BNI', 'BRI', 'CIMB Niaga', 'Danamon', 
  'Permata Bank', 'Maybank', 'OCBC NISP', 'Bank Mega',
  'BTN', 'Bank Syariah Indonesia', 'Jenius', 'GoPay', 'OVO', 'DANA'
]

export function ProfileForm({ userId, initialData }: ProfileFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  // Parse bank details from JSONB
  const bankDetails = initialData?.bank_details || {}

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      company_name: initialData?.company_name || '',
      company_address: initialData?.company_address || '',
      company_phone: initialData?.company_phone || '',
      bank_name: bankDetails.bank_name || '',
      account_number: bankDetails.account_number || '',
      account_holder_name: bankDetails.account_holder_name || '',
    },
  })

  const onSubmit = async (data: ProfileFormData) => {
    setIsLoading(true)

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: userId,
          company_name: data.company_name,
          company_address: data.company_address,
          company_phone: data.company_phone,
          bank_details: {
            bank_name: data.bank_name,
            account_number: data.account_number,
            account_holder_name: data.account_holder_name,
          },
        })

      if (error) {
        throw error
      }

      toast({
        title: "Profil berhasil disimpan",
        description: "Informasi perusahaan Anda telah diperbarui.",
      })
    } catch (error) {
      console.error('Error updating profile:', error)
      toast({
        title: "Gagal menyimpan profil",
        description: "Terjadi kesalahan saat menyimpan data. Silakan coba lagi.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold mb-4">Logo Perusahaan</h2>
        <LogoUpload 
          userId={userId}
          currentLogoUrl={initialData?.company_logo_url}
        />
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="company_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Perusahaan</FormLabel>
                  <FormControl>
                    <Input placeholder="PT. Contoh Indonesia" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="company_phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nomor Telepon</FormLabel>
                  <FormControl>
                    <Input placeholder="+62812345678" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="company_address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Alamat Perusahaan</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Jl. Contoh No. 123, Jakarta Selatan, 12345"
                    className="resize-none"
                    rows={3}
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="border-t pt-6">
            <h3 className="text-lg font-medium mb-4">Informasi Bank</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="bank_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Bank</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih bank" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {INDONESIAN_BANKS.map((bank) => (
                          <SelectItem key={bank} value={bank}>
                            {bank}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="account_holder_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Pemilik Rekening</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="mt-6">
              <FormField
                control={form.control}
                name="account_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nomor Rekening</FormLabel>
                    <FormControl>
                      <Input placeholder="1234567890" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="flex justify-end pt-6">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Menyimpan...' : 'Simpan Profil'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}