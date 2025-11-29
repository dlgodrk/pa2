'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { differenceInDays } from 'date-fns'
import Link from 'next/link'

export default function DashboardPage() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [pregnancyDays, setPregnancyDays] = useState(0)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (profile?.pregnancy_start_date) {
      const days = differenceInDays(new Date(), new Date(profile.pregnancy_start_date))
      setPregnancyDays(days > 0 ? days : 0)
    }
  }, [profile])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    )
  }

  if (!user || !profile) {
    return null
  }

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, var(--lavender) 0%, var(--mint) 50%, var(--cream) 100%)' }}>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* 상단: 임신 일차 표시 */}
        <div className="bg-white rounded-3xl shadow-lg p-8 mb-8 text-center">
          <p className="text-gray-600 mb-2">오늘은</p>
          <h1 className="text-4xl font-bold mb-4" style={{ color: 'var(--soft-purple)' }}>
            임신 {pregnancyDays}일차
          </h1>
          <p className="text-gray-500 text-sm">
            {profile.pregnancy_start_date ? `시작일: ${new Date(profile.pregnancy_start_date).toLocaleDateString('ko-KR')}` : ''}
          </p>
        </div>

        {/* 중앙: 귀여운 아기 캐릭터 일러스트 */}
        <div className="bg-white rounded-3xl shadow-lg p-12 mb-8">
          <div className="flex items-center justify-center">
            <div className="text-center">
              <div className="text-8xl mb-4">👶</div>
              <p className="text-gray-600 font-medium">건강한 임신을 응원합니다!</p>
            </div>
          </div>
        </div>

        {/* 하단: 4가지 메뉴 버튼 */}
        <div className="grid grid-cols-2 gap-4">
          <Link href="/quiz">
            <div className="bg-white rounded-3xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer text-center">
              <div className="text-5xl mb-3">📝</div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--soft-purple)' }}>
                퀴즈
              </h3>
              <p className="text-sm text-gray-600">하루 1문제 도전!</p>
            </div>
          </Link>

          <Link href="/checklist">
            <div className="bg-white rounded-3xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer text-center">
              <div className="text-5xl mb-3">✅</div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--soft-purple)' }}>
                체크리스트
              </h3>
              <p className="text-sm text-gray-600">준비 사항 확인</p>
            </div>
          </Link>

          <Link href="/calculator">
            <div className="bg-white rounded-3xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer text-center">
              <div className="text-5xl mb-3">📅</div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--soft-purple)' }}>
                임신주수 계산
              </h3>
              <p className="text-sm text-gray-600">주수와 예정일</p>
            </div>
          </Link>

          <Link href="/tips">
            <div className="bg-white rounded-3xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer text-center">
              <div className="text-5xl mb-3">💡</div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--soft-purple)' }}>
                팁/정보
              </h3>
              <p className="text-sm text-gray-600">주차별 정보</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
