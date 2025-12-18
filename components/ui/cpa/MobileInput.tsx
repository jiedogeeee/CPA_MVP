import React, { forwardRef } from 'react'
import { cn } from '@/lib/utils'
import { Eye, EyeOff, Search } from 'lucide-react'

interface MobileInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  showPasswordToggle?: boolean
  onRightIconClick?: () => void
}

export const MobileInput = forwardRef<HTMLInputElement, MobileInputProps>(
  (
    {
      className,
      type = 'text',
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      showPasswordToggle = false,
      onRightIconClick,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = React.useState(false)
    const [isFocused, setIsFocused] = React.useState(false)

    const inputType = type === 'password' && showPassword ? 'text' : type
    const hasError = !!error

    const handleRightIconClick = () => {
      if (showPasswordToggle) {
        setShowPassword(!showPassword)
      }
      onRightIconClick?.()
    }

    const renderRightIcon = () => {
      if (showPasswordToggle) {
        return showPassword ? (
          <EyeOff className="w-5 h-5 text-gray-400" />
        ) : (
          <Eye className="w-5 h-5 text-gray-400" />
        )
      }
      return rightIcon
    }

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {label}
          </label>
        )}
        
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            type={inputType}
            className={cn(
              'w-full px-4 py-3 text-base border rounded-lg transition-all duration-200',
              'placeholder:text-gray-400 focus:outline-none focus:ring-2',
              leftIcon && 'pl-12',
              (rightIcon || showPasswordToggle) && 'pr-12',
              hasError
                ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                : isFocused
                ? 'border-blue-500 focus:ring-blue-500 focus:border-blue-500'
                : 'border-gray-300 focus:border-blue-500',
              className
            )}
            onFocus={(e) => {
              setIsFocused(true)
              props.onFocus?.(e)
            }}
            onBlur={(e) => {
              setIsFocused(false)
              props.onBlur?.(e)
            }}
            {...props}
          />

          {(rightIcon || showPasswordToggle) && (
            <button
              type="button"
              onClick={handleRightIconClick}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              {renderRightIcon()}
            </button>
          )}
        </div>

        {error && (
          <p className="mt-2 text-sm text-red-600">{error}</p>
        )}

        {helperText && !error && (
          <p className="mt-2 text-sm text-gray-500">{helperText}</p>
        )}
      </div>
    )
  }
)

MobileInput.displayName = 'MobileInput'