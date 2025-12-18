import React, { useState } from 'react'
import { cn } from '@/lib/utils'

interface MobileTabProps {
  tabs: Array<{
    id: string
    label: string
    icon?: React.ReactNode
    badge?: number | string
    disabled?: boolean
  }>
  activeTab: string
  onTabChange: (tabId: string) => void
  variant?: 'default' | 'pills' | 'segmented'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export const MobileTabs: React.FC<MobileTabProps> = ({
  tabs,
  activeTab,
  onTabChange,
  variant = 'default',
  size = 'md',
  className
}) => {
  const sizeClasses = {
    sm: 'text-xs py-2 px-3',
    md: 'text-sm py-2.5 px-4',
    lg: 'text-base py-3 px-6'
  }

  if (variant === 'pills') {
    return (
      <div className={cn('flex gap-2 p-1 bg-gray-100 rounded-lg', className)}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => !tab.disabled && onTabChange(tab.id)}
            disabled={tab.disabled}
            className={cn(
              'flex-1 flex items-center justify-center rounded-md transition-all duration-200 font-medium',
              sizeClasses[size],
              activeTab === tab.id
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900',
              tab.disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            {tab.icon && <span className="mr-2">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge && (
              <span className="ml-2 px-2 py-0.5 text-xs bg-red-500 text-white rounded-full">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>
    )
  }

  if (variant === 'segmented') {
    return (
      <div className={cn('relative flex bg-gray-100 rounded-lg p-1', className)}>
        <div
          className="absolute top-1 bottom-1 bg-white rounded-md shadow-sm transition-all duration-300"
          style={{
            left: `${(tabs.findIndex(t => t.id === activeTab) / tabs.length) * 100}%`,
            width: `${(1 / tabs.length) * 100}%`
          }}
        />
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => !tab.disabled && onTabChange(tab.id)}
            disabled={tab.disabled}
            className={cn(
              'relative flex-1 flex items-center justify-center rounded-md py-2 transition-all duration-200 font-medium z-10',
              sizeClasses[size],
              activeTab === tab.id
                ? 'text-blue-600'
                : 'text-gray-600 hover:text-gray-900',
              tab.disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            {tab.icon && <span className="mr-2">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge && (
              <span className="ml-2 px-2 py-0.5 text-xs bg-red-500 text-white rounded-full">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>
    )
  }

  // Default variant
  return (
    <div className={cn('border-b border-gray-200', className)}>
      <div className="flex overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => !tab.disabled && onTabChange(tab.id)}
            disabled={tab.disabled}
            className={cn(
              'flex items-center whitespace-nowrap border-b-2 transition-all duration-200 font-medium',
              sizeClasses[size],
              activeTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
              tab.disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            {tab.icon && <span className="mr-2">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge && (
              <span className="ml-2 px-2 py-0.5 text-xs bg-red-500 text-white rounded-full">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}