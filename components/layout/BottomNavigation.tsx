'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface NavItem {
  id: string
  label: string
  icon: React.ReactNode
  href: string
}

interface BottomNavigationProps {
  items: NavItem[]
  className?: string
}

export function BottomNavigation({ items, className = "" }: BottomNavigationProps) {
  const pathname = usePathname()

  return (
    <nav className={`fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t border-border safe-area-bottom z-50 ${className}`}>
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-around h-16">
          {items.map((item) => {
            const isActive = pathname === item.href
            
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`
                  mobile-button touch-feedback flex flex-col items-center justify-center flex-1 h-full
                  transition-colors duration-200 relative group
                  ${isActive 
                    ? 'text-primary' 
                    : 'text-text-secondary hover:text-foreground'
                  }
                `}
                prefetch={true}
              >
                <div className={`mb-1 transition-all duration-200 ${
                  isActive ? 'scale-110 text-primary' : 'scale-100 group-hover:scale-105'
                }`}>
                  {item.icon}
                </div>
                <span className="text-xs font-medium truncate px-1 transition-colors">
                  {item.label}
                </span>
                {isActive && (
                  <div className="absolute top-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
                )}
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}