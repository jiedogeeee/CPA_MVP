import React from 'react'
import { cn } from '@/lib/utils'

interface MobileButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  fullWidth?: boolean
}

export function MobileButton({
  children,
  className,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  ...props
}: MobileButtonProps) {
  const baseStyles = [
    'inline-flex items-center justify-center',
    'rounded-lg font-medium transition-all duration-200',
    'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed'
  ]

  const variants = {
    primary: [
      'bg-primary text-white hover:bg-primary-dark active:bg-primary-dark/90',
      'shadow-sm active:shadow-sm active:scale-95'
    ],
    secondary: [
      'bg-gray-100 text-gray-900 hover:bg-gray-200 active:bg-gray-200/90',
      'dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700'
    ],
    outline: [
      'border border-border bg-background hover:bg-gray-50 active:bg-gray-50/90',
      'dark:hover:bg-gray-800'
    ],
    ghost: [
      'hover:bg-gray-100 active:bg-gray-100/90',
      'dark:hover:bg-gray-800'
    ],
    danger: [
      'bg-error text-white hover:bg-red-600 active:bg-red-600/90',
      'shadow-sm active:shadow-sm active:scale-95'
    ]
  }

  const sizes = {
    sm: 'px-3 py-2 text-sm min-h-[36px]',
    md: 'px-4 py-3 text-sm min-h-[44px]',
    lg: 'px-6 py-4 text-base min-h-[52px]'
  }

  const widthStyles = fullWidth ? 'w-full' : ''

  return (
    <button
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        widthStyles,
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {children}
    </button>
  )
}