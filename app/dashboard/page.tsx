'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { differenceInDays } from 'date-fns'
import Link from 'next/link'
import Image from 'next/image'

export default function DashboardPage() {
  const { user, profile, loading, signOut } = useAuth()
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

  const handleLogout = async () => {
    await signOut()
    router.push('/auth')
  }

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
    <div className="min-h-screen pb-24" style={{ background: 'linear-gradient(135deg, #e9d5ff 0%, #fce7f3 100%)' }}>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* 상단: 로그아웃 버튼 */}
        <div className="flex justify-end mb-4">
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-2xl text-sm font-medium text-gray-600 hover:text-purple-600 transition-colors"
          >
            로그아웃
          </button>
        </div>

        {/* 임신 일차 표시 (임산부일 때만) */}
        {profile.user_type === 'pregnant' && profile.pregnancy_start_date && (
          <div className="bg-white rounded-3xl shadow-lg p-6 mb-8 text-center">
            <p className="text-gray-600 mb-2">오늘은</p>
            <h1 className="text-3xl font-bold mb-2" style={{ color: '#a78bfa' }}>
              임신 {pregnancyDays}일차
            </h1>
            <p className="text-gray-500 text-sm">
              {new Date(profile.pregnancy_start_date).toLocaleDateString('ko-KR')}부터
            </p>
          </div>
        )}

        {/* 중앙: 귀여운 아기 캐릭터 일러스트 */}
        <div className="flex flex-col items-center justify-center mb-16" style={{ minHeight: '50vh' }}>
          <div className="relative mb-8">
            {/* 아기 얼굴 일러스트 */}
            <div className="w-48 h-48 rounded-full bg-white shadow-lg flex items-center justify-center overflow-hidden">
              <Image
                src="/babyface.png"
                alt="아기 얼굴"
                width={192}
                height={192}
                className="object-cover"
              />
            </div>
            {/* 하트 장식 */}
            <div className="absolute -top-2 -right-2 text-4xl">💗</div>
            {/* 닉네임 표시 */}
            <div className="text-center mt-4 text-sm text-gray-500">
              {profile.nickname ? `${profile.nickname}님` : '환영합니다!'}
            </div>
          </div>

          <h2 className="text-2xl font-bold text-center mb-2" style={{ color: '#a78bfa' }}>
            하루맘
          </h2>
          <p className="text-gray-600 text-center">
            {profile.user_type === 'pregnant'
              ? '건강한 임신을 응원합니다!'
              : profile.user_type === 'preparing'
              ? '행복한 준비를 응원합니다!'
              : '함께해요!'}
          </p>
        </div>
      </div>

      {/* 하단: 고정 네비게이션 바 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-3 gap-4 py-4">
            <Link href="/quiz">
              <div className="flex flex-col items-center justify-center cursor-pointer group">
                <div className="text-3xl mb-1 group-hover:scale-110 transition-transform">📝</div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-purple-600">퀴즈</span>
              </div>
            </Link>

            <Link href="/checklist">
              <div className="flex flex-col items-center justify-center cursor-pointer group">
                <div className="text-3xl mb-1 group-hover:scale-110 transition-transform">✅</div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-purple-600">체크리스트</span>
              </div>
            </Link>

            <Link href="/tips">
              <div className="flex flex-col items-center justify-center cursor-pointer group">
                <div className="text-3xl mb-1 group-hover:scale-110 transition-transform">💡</div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-purple-600">팁/정보</span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
