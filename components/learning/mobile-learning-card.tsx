/**
 * 移动端学习卡片组件
 * 
 * 专为移动设备设计的学习卡片组件，支持触摸操作和手势识别。
 */

'use client'

import React, { useState, useRef, useEffect } from 'react'
import { motion, PanInfo, useAnimation } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { 
  Play, 
  Pause, 
  CheckCircle, 
  Clock, 
  BookOpen, 
  Star,
  ChevronRight,
  Heart,
  Share,
  Bookmark
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface MobileLearningCardProps {
  title: string
  description: string
  progress?: number
  duration?: number
  difficulty?: 'easy' | 'medium' | 'hard'
  status?: 'not_started' | 'in_progress' | 'completed'
  thumbnail?: string
  tags?: string[]
  onStart?: () => void
  onPause?: () => void
  onResume?: () => void
  onShare?: () => void
  onBookmark?: () => void
  onLike?: () => void
  isBookmarked?: boolean
  isLiked?: boolean
  className?: string
}

export default function MobileLearningCard({
  title,
  description,
  progress = 0,
  duration = 0,
  difficulty = 'medium',
  status = 'not_started',
  thumbnail,
  tags = [],
  onStart,
  onPause,
  onResume,
  onShare,
  onBookmark,
  onLike,
  isBookmarked = false,
  isLiked = false,
  className
}: MobileLearningCardProps) {
  const [isActionsVisible, setIsActionsVisible] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const controls = useAnimation()

  // 处理手势操作
  const handlePan = (event: any, info: PanInfo) => {
    // 左滑显示操作按钮
    if (info.offset.x < -50) {
      setIsActionsVisible(true)
    } else {
      setIsActionsVisible(false)
    }
  }

  const handlePanEnd = () => {
    if (isActionsVisible) {
      controls.start({ x: -100 })
    } else {
      controls.start({ x: 0 })
    }
  }

  // 获取难度颜色
  const getDifficultyColor = () => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800'
      case 'medium':
        return 'bg-amber-100 text-amber-800'
      case 'hard':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // 获取状态图标
  const getStatusIcon = () => {
    switch (status) {
      case 'not_started':
        return <Play className="h-5 w-5 text-gray-500" />
      case 'in_progress':
        return <Pause className="h-5 w-5 text-blue-500" />
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      default:
        return <Play className="h-5 w-5 text-gray-500" />
    }
  }

  // 获取状态文本
  const getStatusText = () => {
    switch (status) {
      case 'not_started':
        return '未开始'
      case 'in_progress':
        return '学习中'
      case 'completed':
        return '已完成'
      default:
        return '未开始'
    }
  }

  // 格式化时长
  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes}分钟`
    } else {
      const hours = Math.floor(minutes / 60)
      const remainingMinutes = minutes % 60
      return `${hours}小时${remainingMinutes > 0 ? remainingMinutes + '分钟' : ''}`
    }
  }

  // 处理卡片点击
  const handleCardClick = () => {
    if (status === 'not_started' && onStart) {
      onStart()
    } else if (status === 'in_progress' && onPause) {
      onPause()
    } else if (status === 'in_progress' && onResume) {
      onResume()
    }
    
    // 触觉反馈
    if (navigator.vibrate) {
      navigator.vibrate(50)
    }
  }

  // 处理操作按钮点击
  const handleActionClick = (action: () => void, e: React.MouseEvent) => {
    e.stopPropagation()
    action()
    
    // 触觉反馈
    if (navigator.vibrate) {
      navigator.vibrate([30, 10, 30])
    }
  }

  return (
    <div className={cn('relative', className)}>
      {/* 主卡片 */}
      <motion.div
        ref={cardRef}
        className="relative overflow-hidden rounded-xl bg-white shadow-lg"
        animate={controls}
        drag="x"
        dragConstraints={{ left: -100, right: 0 }}
        dragElastic={0.2}
        onPan={handlePan}
        onPanEnd={handlePanEnd}
        whileTap={{ scale: 0.98 }}
        onTap={handleCardClick}
        onTapStart={() => setIsPressed(true)}
        onTapCancel={() => setIsPressed(false)}
        onTap={() => setIsPressed(false)}
      >
        <Card className="h-full cursor-pointer border-0 shadow-none">
          {/* 缩略图 */}
          {thumbnail && (
            <div className="relative h-40 overflow-hidden">
              <img 
                src={thumbnail} 
                alt={title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              {/* 状态覆盖层 */}
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90">
                  {getStatusIcon()}
                </div>
              </div>
            </div>
          )}
          
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="line-clamp-2 text-lg leading-tight">
                {title}
              </CardTitle>
              <div className="flex items-center gap-1">
                <Badge variant="outline" className={getDifficultyColor()}>
                  {difficulty === 'easy' ? '简单' : difficulty === 'medium' ? '中等' : '困难'}
                </Badge>
                {status === 'completed' && (
                  <Star className="h-4 w-4 text-amber-500 fill="currentColor" />
                )}
              </div>
            </div>
            <CardDescription className="line-clamp-2 text-sm">
              {description}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="pt-0">
            {/* 标签 */}
            {tags.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-1">
                {tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
            
            {/* 进度和信息 */}
            <div className="space-y-3">
              {status === 'in_progress' && progress > 0 && (
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span>学习进度</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              )}
              
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{formatDuration(duration)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <BookOpen className="h-3 w-3" />
                  <span>{getStatusText()}</span>
                </div>
              </div>
            </div>
            
            {/* 主要操作按钮 */}
            <Button 
              className="mt-4 w-full" 
              onClick={handleCardClick}
              disabled={isPressed}
            >
              {status === 'not_started' && (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  开始学习
                </>
              )}
              {status === 'in_progress' && onPause && (
                <>
                  <Pause className="mr-2 h-4 w-4" />
                  暂停学习
                </>
              )}
              {status === 'completed' && (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  重新学习
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </motion.div>
      
      {/* 侧滑操作面板 */}
      <motion.div
        className="absolute inset-y-0 right-0 flex w-20 items-center justify-center bg-blue-500"
        initial={{ x: 100 }}
        animate={{ x: isActionsVisible ? 0 : 100 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="flex flex-col gap-2">
          <button
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white"
            onClick={(e) => handleActionClick(() => onBookmark?.(), e)}
            aria-label="收藏"
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
          
          <button
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white"
            onClick={(e) => handleActionClick(() => onLike?.(), e)}
            aria-label="点赞"
          >
            <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>
          
          <button
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white"
            onClick={(e) => handleActionClick(() => onShare?.(), e)}
            aria-label="分享"
          >
            <Share className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
      
      {/* 右滑提示 */}
      <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0">
        <ChevronRight className="h-5 w-5 text-gray-400" />
      </div>
    </div>
  )
}