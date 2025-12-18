import React from 'react'

interface MobileLayoutProps {
  children: React.ReactNode
  title?: string
  showBackButton?: boolean
  onBackClick?: () => void
  rightAction?: React.ReactNode
  className?: string
}

export function MobileLayout({
  children,
  title,
  showBackButton = false,
  onBackClick,
  rightAction,
  className = ""
}: MobileLayoutProps) {
  const handleBack = () => {
    if (onBackClick) {
      onBackClick()
    } else {
      // 默认返回行为
      window.history.back()
    }
  }

  return (
    <div className={`mobile-container bg-background ${className}`}>
      {/* 移动端头部 */}
      {(title || showBackButton || rightAction) && (
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border safe-area-top">
          <div className="flex items-center justify-between px-4 py-3 h-14">
            <div className="flex items-center gap-3 min-w-0">
              {showBackButton && (
                <button
                  onClick={handleBack}
                  className="mobile-button touch-feedback p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  aria-label="返回"
                >
                  <svg 
                    className="w-5 h-5" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M15 19l-7-7 7-7" 
                    />
                  </svg>
                </button>
              )}
              {title && (
                <h1 className="text-lg font-semibold truncate px-1">
                  {title}
                </h1>
              )}
            </div>
            {rightAction && (
              <div className="flex-shrink-0 ml-2">
                {rightAction}
              </div>
            )}
          </div>
        </header>
      )}

      {/* 主内容区域 */}
      <main className="flex-1 mobile-scroll overflow-y-auto">
        <div className="max-w-lg mx-auto w-full px-4 py-4">
          {children}
        </div>
      </main>

      {/* 移动端底部安全区域 */}
      <div className="safe-area-bottom" />
    </div>
  )
}