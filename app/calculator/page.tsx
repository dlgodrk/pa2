'use client'

import { useState } from 'react'
import { differenceInDays, addDays, addWeeks } from 'date-fns'
import Link from 'next/link'

export default function CalculatorPage() {
  const [lastPeriodDate, setLastPeriodDate] = useState('')
  const [result, setResult] = useState<{
    weeks: number
    days: number
    totalDays: number
    dueDate: string
  } | null>(null)

  const handleCalculate = () => {
    if (!lastPeriodDate) return

    const startDate = new Date(lastPeriodDate)
    const today = new Date()
    const totalDays = differenceInDays(today, startDate)

    const weeks = Math.floor(totalDays / 7)
    const days = totalDays % 7

    // 예정일 = 마지막 생리일 + 280일 (40주)
    const dueDate = addDays(startDate, 280)

    setResult({
      weeks,
      days,
      totalDays,
      dueDate: dueDate.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    })
  }

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, var(--mint) 0%, var(--lavender) 100%)' }}>
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/dashboard" className="inline-flex items-center text-gray-600 hover:text-purple-600 mb-4">
            ← 돌아가기
          </Link>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--soft-purple)' }}>
            임신주수 계산
          </h1>
          <p className="text-gray-600">마지막 생리 시작일을 입력하세요</p>
        </div>

        {/* 입력 카드 */}
        <div className="bg-white rounded-3xl shadow-lg p-8 mb-6">
          <div className="mb-6">
            <label htmlFor="lastPeriodDate" className="block text-sm font-medium text-gray-700 mb-3">
              마지막 생리 시작일
            </label>
            <input
              id="lastPeriodDate"
              type="date"
              value={lastPeriodDate}
              onChange={(e) => setLastPeriodDate(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-300"
            />
          </div>

          <button
            onClick={handleCalculate}
            disabled={!lastPeriodDate}
            className="w-full py-4 rounded-2xl font-semibold text-white transition-all disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, var(--soft-purple) 0%, var(--pink) 100%)' }}
          >
            계산하기
          </button>
        </div>

        {/* 결과 카드 */}
        {result && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl shadow-lg p-8">
              <div className="text-center mb-6">
                <div className="text-5xl mb-4">🤰</div>
                <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--soft-purple)' }}>
                  현재 임신 주수
                </h2>
                <div className="text-4xl font-bold" style={{ color: 'var(--soft-purple)' }}>
                  {result.weeks}주 {result.days}일
                </div>
                <div className="text-gray-600 mt-2">총 {result.totalDays}일</div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <div className="flex items-center justify-between">
                  <div className="text-gray-700 font-medium">출산 예정일</div>
                  <div className="text-lg font-bold" style={{ color: 'var(--soft-purple)' }}>
                    {result.dueDate}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-lg p-6">
              <div className="flex items-start gap-3">
                <div className="text-2xl">💡</div>
                <div className="flex-1">
                  <div className="font-semibold mb-2" style={{ color: 'var(--soft-purple)' }}>
                    안내
                  </div>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• 임신 주수는 마지막 생리 시작일부터 계산됩니다.</li>
                    <li>• 출산 예정일은 평균 40주(280일) 기준입니다.</li>
                    <li>• 정확한 예정일은 산부인과 진료를 통해 확인하세요.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
