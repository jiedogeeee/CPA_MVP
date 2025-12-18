'use client'

import React, { useState } from 'react'
import { MobileButton } from '@/components/ui/MobileButton'

interface Statement {
  id: number
  text: string
  correct: boolean
}

interface JudgmentTaskProps {
  statements: Statement[]
  instruction: string
  correctAnswer: string
  onAnswer: (answer: string) => void
  disabled?: boolean
}

export function JudgmentTask({ 
  statements, 
  instruction, 
  correctAnswer, 
  onAnswer, 
  disabled = false 
}: JudgmentTaskProps) {
  const [selectedStatements, setSelectedStatements] = useState<number[]>([])

  const handleStatementToggle = (statementId: number) => {
    if (disabled) return

    setSelectedStatements(prev => 
      prev.includes(statementId)
        ? prev.filter(id => id !== statementId)
        : [...prev, statementId]
    )
  }

  const handleSubmit = () => {
    const answer = selectedStatements.sort((a, b) => a - b).join(',')
    onAnswer(answer)
  }

  const isCorrect = () => {
    const correctIds = statements
      .filter(s => s.correct)
      .map(s => s.id)
      .sort((a, b) => a - b)
    
    return JSON.stringify(selectedStatements.sort((a, b) => a - b)) === 
           JSON.stringify(correctIds)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-700 font-medium">{instruction}</p>
      
      <div className="space-y-3">
        {statements.map((statement) => (
          <div
            key={statement.id}
            className={`
              p-4 bg-white border-2 rounded-lg cursor-pointer transition-all
              ${selectedStatements.includes(statement.id)
                ? 'border-primary bg-primary/5'
                : 'border-gray-300 hover:border-gray-400'
              }
              ${disabled ? 'cursor-not-allowed opacity-50' : ''}
            `}
            onClick={() => handleStatementToggle(statement.id)}
          >
            <div className="flex items-center">
              <div className={`
                w-5 h-5 rounded border-2 mr-3 flex items-center justify-center transition-colors
                ${selectedStatements.includes(statement.id)
                  ? 'border-primary bg-primary'
                  : 'border-gray-300'
                }
              `}>
                {selectedStatements.includes(statement.id) && (
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className="flex-1 text-gray-800">
                {statement.id}. {statement.text}
              </span>
              {!disabled && (
                <div className={`
                  px-2 py-1 text-xs rounded-full
                  ${statement.correct 
                    ? 'bg-success/10 text-success' 
                    : 'bg-error/10 text-error'
                  }
                `}>
                  {statement.correct ? '正确' : '错误'}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 提示信息 */}
      {!disabled && (
        <div className="text-center text-sm text-text-secondary">
          <p>选择所有你认为正确的说法</p>
          {isCorrect() && selectedStatements.length > 0 && (
            <p className="text-success font-medium mt-1">✓ 选择正确！</p>
          )}
        </div>
      )}

      {/* 提交按钮 */}
      {!disabled && (
        <MobileButton
          variant="primary"
          fullWidth
          onClick={handleSubmit}
          disabled={selectedStatements.length === 0}
        >
          确认选择
        </MobileButton>
      )}

      {/* 参考答案（禁用时显示） */}
      {disabled && (
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm font-medium text-gray-700 mb-2">正确答案：</p>
          <div className="space-y-2">
            {statements
              .filter(s => s.correct)
              .map(s => (
                <div key={s.id} className="flex items-center text-sm">
                  <div className="w-5 h-5 bg-success/10 border border-success/30 rounded mr-2 flex items-center justify-center">
                    <svg className="w-3 h-3 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span>{s.id}. {s.text}</span>
                </div>
              ))
            }
          </div>
        </div>
      )}
    </div>
  )
}