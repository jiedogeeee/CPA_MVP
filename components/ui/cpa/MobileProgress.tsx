import React from 'react'
import { cn } from '@/lib/utils'

interface MobileProgressProps {
  value: number // 0-100
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  showLabel?: boolean
  label?: string
}

export const MobileProgress: React.FC<MobileProgressProps> = ({
  value,
  variant = 'default',
  size = 'md',
  className,
  showLabel = true,
  label
}) => {
  const variantClasses = {
    default: 'bg-gray-200',
    primary: 'bg-blue-200',
    success: 'bg-green-200',
    warning: 'bg-yellow-200',
    error: 'bg-red-200'
  }

  const progressClasses = {
    default: 'bg-gray-600',
    primary: 'bg-blue-600',
    success: 'bg-green-600',
    warning: 'bg-yellow-600',
    error: 'bg-red-600'
  }

  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  }

  const percentage = Math.min(100, Math.max(0, value))

  return (
    <div className={cn('w-full', className)}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">
            {label || '进度'}
          </span>
          <span className="text-sm text-gray-600">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
      <div
        className={cn(
          'w-full rounded-full overflow-hidden',
          variantClasses[variant],
          sizeClasses[size]
        )}
      >
        <div
          className={cn(
            'h-full rounded-full transition-all duration-300 ease-out',
            progressClasses[variant]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

// 圆形进度条组件
interface CircularProgressProps {
  value: number
  max?: number
  size?: number
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error'
  strokeWidth?: number
  showLabel?: boolean
  label?: string
  className?: string
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  value,
  max = 100,
  size = 80,
  variant = 'primary',
  strokeWidth = 8,
  showLabel = false,
  label,
  className
}) => {
  const variantColors = {
    default: {
      track: 'text-gray-200',
      progress: 'text-gray-600'
    },
    primary: {
      track: 'text-blue-200',
      progress: 'text-blue-600'
    },
    success: {
      track: 'text-green-200',
      progress: 'text-green-600'
    },
    warning: {
      track: 'text-yellow-200',
      progress: 'text-yellow-600'
    },
    error: {
      track: 'text-red-200',
      progress: 'text-red-600'
    }
  }

  const colors = variantColors[variant]
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const progress = Math.min(value, max)
  const percentage = (progress / max) * 100
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        {/* 背景圆圈 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className={colors.track}
        />
        {/* 进度圆圈 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className={colors.progress}
          style={{
            transition: 'stroke-dashoffset 0.3s ease'
          }}
        />
      </svg>
      
      {/* 中心标签 */}
      {(showLabel || label) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {label && (
            <span className="text-xs text-gray-500 mb-1">{label}</span>
          )}
          <span className="text-sm font-medium text-gray-900">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  )
}

export default MobileProgress