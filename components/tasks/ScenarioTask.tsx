'use client'

import React, { useState } from 'react'
import { MobileButton } from '@/components/ui/MobileButton'

interface ScenarioTaskProps {
  scenario: string
  questions: string[]
  instruction?: string
  onAnswer: (answer: string) => void
  disabled?: boolean
}

export function ScenarioTask({ 
  scenario, 
  questions, 
  instruction = '请根据场景回答以下问题', 
  onAnswer, 
  disabled = false 
}: ScenarioTaskProps) {
  const [answers, setAnswers] = useState<string[]>(new Array(questions.length).fill(''))
  const [currentQuestion, setCurrentQuestion] = useState(0)

  const handleAnswerChange = (index: number, answer: string) => {
    if (disabled) return
    
    const newAnswers = [...answers]
    newAnswers[index] = answer
    setAnswers(newAnswers)
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleSubmit = () => {
    const combinedAnswer = answers.map((answer, index) => 
      `问题${index + 1}：${answer || '(未回答)'}`
    ).join('\n')
    onAnswer(combinedAnswer)
  }

  const allQuestionsAnswered = answers.every(answer => answer.trim() !== '')

  return (
    <div className="space-y-4">
      {/* 场景描述 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center mb-2">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
            <span className="text-white text-sm font-bold">📖</span>
          </div>
          <h3 className="font-semibold text-blue-900">场景描述</h3>
        </div>
        <p className="text-sm text-blue-800 leading-relaxed">
          {scenario}
        </p>
      </div>

      <p className="text-sm text-gray-700 font-medium">{instruction}</p>

      {/* 问题导航 */}
      <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
        <div className="text-sm text-gray-600">
          问题 {currentQuestion + 1} / {questions.length}
        </div>
        <div className="flex gap-1">
          {questions.map((_, index) => (
            <div
              key={index}
              className={`
                w-2 h-2 rounded-full transition-colors
                ${index === currentQuestion 
                  ? 'bg-primary' 
                  : answers[index].trim() 
                    ? 'bg-success' 
                    : 'bg-gray-300'
                }
              `}
            />
          ))}
        </div>
      </div>

      {/* 当前问题 */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-3">
          问题 {currentQuestion + 1}：
        </h4>
        <p className="text-gray-700 mb-4">
          {questions[currentQuestion]}
        </p>
        
        <textarea
          value={answers[currentQuestion]}
          onChange={(e) => handleAnswerChange(currentQuestion, e.target.value)}
          placeholder="请详细回答这个问题..."
          rows={4}
          disabled={disabled}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary resize-none text-sm"
        />
        
        {!disabled && (
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-text-secondary">
              {answers[currentQuestion].length} 字符
            </span>
            {answers[currentQuestion].trim() && (
              <span className="text-xs text-success">✓ 已回答</span>
            )}
          </div>
        )}
      </div>

      {/* 导航按钮 */}
      {!disabled && (
        <div className="flex gap-3">
          <MobileButton
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="flex-1"
          >
            上一题
          </MobileButton>
          
          {currentQuestion < questions.length - 1 ? (
            <MobileButton
              variant="primary"
              onClick={handleNext}
              disabled={!answers[currentQuestion].trim()}
              className="flex-1"
            >
              下一题
            </MobileButton>
          ) : (
            <MobileButton
              variant="primary"
              onClick={handleSubmit}
              disabled={!allQuestionsAnswered}
              className="flex-1"
            >
              提交所有答案
            </MobileButton>
          )}
        </div>
      )}

      {/* 所有问题预览（禁用时显示） */}
      {disabled && (
        <div className="space-y-3">
          <h4 className="font-medium text-gray-900">答题情况：</h4>
          {questions.map((question, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-3">
              <h5 className="text-sm font-medium text-gray-700 mb-2">
                问题 {index + 1}：
              </h5>
              <p className="text-gray-600 text-sm mb-2">
                {question}
              </p>
              <div className="bg-white border border-gray-200 rounded p-2">
                <p className="text-sm text-gray-800">
                  {answers[index] || '<span className="text-gray-400">未回答</span>'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 答题提示 */}
      {!disabled && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <div className="text-amber-600 mt-0.5">💡</div>
            <div className="text-sm text-amber-800">
              <p className="font-medium mb-1">答题提示：</p>
              <ul className="space-y-1 text-xs">
                <li>• 仔细阅读场景，理解具体情境</li>
                <li>• 结合知识点，应用相关概念</li>
                <li>• 答案要具体、有逻辑性</li>
                <li>• 可以分步骤说明你的思路</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}