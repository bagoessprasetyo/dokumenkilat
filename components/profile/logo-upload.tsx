'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { createClient } from '@/lib/supabase/client'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'

interface LogoUploadProps {
  userId: string
  currentLogoUrl?: string | null
}

export function LogoUpload({ userId, currentLogoUrl }: LogoUploadProps) {
  const [logoUrl, setLogoUrl] = useState<string | null>(currentLogoUrl || null)
  const [isUploading, setIsUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const supabase = createClient()

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0])
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0])
    }
  }

  const handleFileUpload = async (file: File) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'File tidak valid',
        description: 'Silakan pilih file gambar (PNG, JPG, GIF).',
        variant: 'destructive',
      })
      return
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: 'File terlalu besar',
        description: 'Ukuran file maksimal 2MB.',
        variant: 'destructive',
      })
      return
    }

    setIsUploading(true)

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${userId}/logo.${fileExt}`
      const filePath = `${userId}/logo.${fileExt}`

      // Delete old logo if exists
      if (currentLogoUrl) {
        const oldFileName = currentLogoUrl.split('/').pop()
        if (oldFileName) {
          await supabase.storage
            .from('company-logos')
            .remove([`${userId}/${oldFileName}`])
        }
      }

      // Upload new logo
      const { data, error: uploadError } = await supabase.storage
        .from('company-logos')
        .upload(filePath, file, {
          upsert: true
        })

      if (uploadError) {
        throw uploadError
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('company-logos')
        .getPublicUrl(filePath)

      const publicUrl = urlData.publicUrl

      // Update profile with new logo URL (use upsert to create if not exists)
      const { error: updateError } = await supabase
        .from('profiles')
        .upsert({ 
          id: userId,
          company_logo_url: publicUrl 
        })

      if (updateError) {
        throw updateError
      }

      setLogoUrl(publicUrl)
      toast({
        title: 'Logo berhasil diunggah',
        description: 'Logo perusahaan telah diperbarui.',
      })
    } catch (error) {
      console.error('Error uploading logo:', error)
      toast({
        title: 'Gagal mengunggah logo',
        description: 'Terjadi kesalahan saat mengunggah file. Silakan coba lagi.',
        variant: 'destructive',
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemoveLogo = async () => {
    if (!logoUrl) return

    setIsUploading(true)

    try {
      // Remove from storage
      const fileName = logoUrl.split('/').pop()
      if (fileName) {
        await supabase.storage
          .from('company-logos')
          .remove([`${userId}/${fileName}`])
      }

      // Update profile (use upsert to create if not exists)
      const { error } = await supabase
        .from('profiles')
        .upsert({ 
          id: userId,
          company_logo_url: null 
        })

      if (error) {
        throw error
      }

      setLogoUrl(null)
      toast({
        title: 'Logo dihapus',
        description: 'Logo perusahaan telah dihapus.',
      })
    } catch (error) {
      console.error('Error removing logo:', error)
      toast({
        title: 'Gagal menghapus logo',
        description: 'Terjadi kesalahan saat menghapus logo.',
        variant: 'destructive',
      })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-4">
      <Label htmlFor="logo-upload">Logo Perusahaan</Label>
      
      {logoUrl ? (
        <div className="relative w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg overflow-hidden">
          <Image
            src={logoUrl}
            alt="Company Logo"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
            <Button
              variant="destructive"
              size="sm"
              onClick={handleRemoveLogo}
              disabled={isUploading}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div
          className={`relative w-full h-32 border-2 border-dashed rounded-lg transition-colors ${
            dragActive
              ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
            {isUploading ? (
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                <p className="text-sm">Mengunggah...</p>
              </div>
            ) : (
              <>
                <ImageIcon className="w-8 h-8 mb-2" />
                <p className="text-sm text-center mb-2">
                  Seret & lepas logo di sini, atau{' '}
                  <button
                    type="button"
                    className="text-blue-600 hover:text-blue-700"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    pilih file
                  </button>
                </p>
                <p className="text-xs text-gray-400">PNG, JPG hingga 2MB</p>
              </>
            )}
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        id="logo-upload"
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {!logoUrl && (
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
        >
          <Upload className="w-4 h-4 mr-2" />
          Pilih Logo
        </Button>
      )}
    </div>
  )
}