'use client'

import { AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface ValidationError {
  field: string
  message: string
  type: 'error' | 'warning'
}

interface FormValidationSummaryProps {
  errors: ValidationError[]
  isValid: boolean
  onScrollToError?: (field: string) => void
}

export function FormValidationSummary({ errors, isValid, onScrollToError }: FormValidationSummaryProps) {
  const errorCount = errors.filter(e => e.type === 'error').length
  const warningCount = errors.filter(e => e.type === 'warning').length

  if (isValid && errorCount === 0) {
    return (
      <Card className="card-professional border-0 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indonesian-green rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-indonesian-green">Form Siap Disimpan</h4>
              <p className="text-sm text-green-600 dark:text-green-400">
                Semua data sudah lengkap dan valid
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (errorCount === 0 && warningCount === 0) return null

  return (
    <Card className="card-professional border-0 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20">
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
              <AlertCircle className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-red-700 dark:text-red-400">
                Perlu Diperbaiki
              </h4>
              <div className="flex items-center gap-2 mt-1">
                {errorCount > 0 && (
                  <Badge variant="destructive" className="text-xs">
                    {errorCount} error
                  </Badge>
                )}
                {warningCount > 0 && (
                  <Badge variant="outline" className="text-xs bg-orange-50 text-orange-700 border-orange-200">
                    {warningCount} peringatan
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Error List */}
          <div className="space-y-2">
            {errors.map((error, index) => (
              <div 
                key={index}
                className="flex items-start gap-3 p-3 bg-white/50 dark:bg-gray-900/30 rounded-lg"
              >
                {error.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {error.field}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {error.message}
                  </p>
                </div>
                {onScrollToError && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onScrollToError(error.field)}
                    className="text-xs h-6 px-2"
                  >
                    Perbaiki
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}