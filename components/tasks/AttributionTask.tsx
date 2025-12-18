'use client'

import React, { useState } from 'react'
import { MobileButton } from '@/components/ui/MobileButton'

interface AttributionTaskProps {
  instruction: string
  options: string[]
  correctAnswer: string
  explanation: string
  onAnswer: (answer: string) => void
  disabled?: boolean
}

export function AttributionTask({ 
  instruction, 
  options, 
  correctAnswer, 
  explanation, 
  onAnswer, 
  disabled = false 
}: AttributionTaskProps) {
  const [selectedOption, setSelectedOption] = useState('')
  const [showAnalysis, setShowAnalysis] = useState(false)

  const handleOptionSelect = (option: string) => {
    if (disabled) return
    setSelectedOption(option)
  }

  const handleSubmit = () => {
    if (!selectedOption.trim()) return
    onAnswer(selectedOption)
  }

  const isCorrect = () => {
    return selectedOption === correctAnswer
  }

  const toggleAnalysis = () => {
    setShowAnalysis(!showAnalysis)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-700 font-medium">{instruction}</p>
      
      {/* 选项列表 */}
      <div className="space-y-3">
        {options.map((option, index) => (
          <div
            key={index}
            className={`
              p-4 bg-white border-2 rounded-lg cursor-pointer transition-all
              ${selectedOption === option
                ? 'border-primary bg-primary/5'
                : 'border-gray-300 hover:border-gray-400'
              }
              ${disabled ? 'cursor-not-allowed' : ''}
            `}
            onClick={() => handleOptionSelect(option)}
          >
            <div className="flex items-center">
              <div className={`
                w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center transition-colors
                ${selectedOption === option
                  ? 'border-primary bg-primary'
                  : 'border-gray-300'
                }
              `}>
                {selectedOption === option && (
                  <div className="w-2 h-2 bg-white rounded-full" />
                )}
              </div>
              <span className="flex-1 text-gray-800">{option}</span>
              {disabled && option === correctAnswer && (
                <div className="ml-2 text-success">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 分析按钮 */}
      {!disabled && (
        <div className="text-center">
          <button
            onClick={toggleAnalysis}
            className="text-sm text-primary hover:text-primary-dark underline"
          >
            {showAnalysis ? '收起分析' : '查看解题思路'}
          </button>
        </div>
      )}

      {/* 分析内容 */}
      {showAnalysis && !disabled && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">💭 解题思路分析</h4>
          <div className="text-sm text-blue-800 space-y-2">
            <p>1. <strong>理解题目：</strong>首先仔细分析题目描述的错误情境</p>
            <p>2. <strong>排除干扰：</strong>去除绝对错误或可能性较小的选项</p>
            <p>3. <strong>深度分析：</strong>考虑最可能的原因，结合常见的错误模式</p>
            <p>4. <strong>验证答案：</strong>确定选择的原因能合理解释原始错误</p>
          </div>
        </div>
      )}

      {/* 提示信息 */}
      {!disabled && selectedOption && (
        <div className={`p-3 rounded-lg text-sm ${
          isCorrect() 
            ? 'bg-success/10 border border-success/20 text-success' 
            : 'bg-error/10 border border-error/20 text-error'
        }`}>
          {isCorrect() ? (
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>选择正确！这是最可能的错误原因。</span>
            </div>
          ) : (
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              <span>请再仔细思考，这可能不是最佳答案。</span>
            </div>
          )}
        </div>
      )}

      {/* 提交按钮 */}
      {!disabled && (
        <MobileButton
          variant="primary"
          fullWidth
          onClick={handleSubmit}
          disabled={!selectedOption.trim()}
        >
          确认选择
        </MobileButton>
      )}

      {/* 答案解析（禁用时显示） */}
      {disabled && (
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm font-medium text-gray-700 mb-2">📝 答案解析：</p>
          <div className="text-sm text-gray-700 leading-relaxed">
            <p className="mb-2">
              <strong>正确答案：</strong>{correctAnswer}
            </p>
            <p>{explanation}</p>
          </div>
        </div>
      )}
    </div>
  )
}