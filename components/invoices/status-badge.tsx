import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/utils/format'
import { 
  Clock, 
  Send, 
  CheckCircle, 
  X,
  FileText
} from 'lucide-react'

type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'void'

interface StatusBadgeProps {
  status: InvoiceStatus
  className?: string
  timestamps?: {
    created_at?: string
    sent_at?: string
    paid_at?: string
    voided_at?: string
  }
  showIcon?: boolean
  showTimestamp?: boolean
}

const statusConfig = {
  draft: {
    label: 'Draft',
    className: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-600',
    icon: FileText,
    timestampKey: 'created_at' as const,
    description: 'Invoice belum dikirim'
  },
  sent: {
    label: 'Terkirim',
    className: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-700/50',
    icon: Send,
    timestampKey: 'sent_at' as const,
    description: 'Menunggu pembayaran'
  },
  paid: {
    label: 'Lunas',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-700/50',
    icon: CheckCircle,
    timestampKey: 'paid_at' as const,
    description: 'Pembayaran diterima'
  },
  void: {
    label: 'Batal',
    className: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-700/50',
    icon: X,
    timestampKey: 'voided_at' as const,
    description: 'Invoice dibatalkan'
  },
}

export function StatusBadge({ 
  status, 
  className, 
  timestamps,
  showIcon = false,
  showTimestamp = false
}: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.draft
  const Icon = config.icon
  
  const getTimestamp = () => {
    if (!timestamps || !showTimestamp) return null
    const timestamp = timestamps[config.timestampKey]
    return timestamp ? formatDate(timestamp) : null
  }

  const timestampText = getTimestamp()

  return (
    <div className="flex items-center gap-2">
      <Badge 
        variant="outline"
        className={cn(config.className, 'font-medium border', className)}
        title={config.description}
      >
        <div className="flex items-center gap-1.5">
          {showIcon && <Icon className="w-3 h-3" />}
          <span>{config.label}</span>
        </div>
      </Badge>
      {timestampText && (
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Clock className="w-3 h-3" />
          <span>{timestampText}</span>
        </div>
      )}
    </div>
  )
}