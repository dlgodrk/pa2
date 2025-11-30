'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { differenceInDays } from 'date-fns'
import Link from 'next/link'
import { Heart, BookOpen, CheckSquare, Lightbulb, LogOut } from 'lucide-react'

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
    <div className="min-h-screen p-4 pb-24">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #ffa3cb 0%, #a78bfa 100%)' }}
            >
              <Heart className="w-5 h-5 text-white fill-white" />
            </div>
            <h1 className="text-2xl" style={{ color: 'var(--primary-600)' }}>
              하루맘
            </h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all hover:opacity-80"
            style={{ borderColor: 'var(--primary-200)', color: 'var(--primary-600)' }}
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">로그아웃</span>
          </button>
        </div>

        {/* Pregnancy Day Card */}
        {profile.user_type === 'pregnant' && profile.pregnancy_start_date && (
          <div
            className="bg-white rounded-3xl shadow-lg p-8 mb-6 border-2 text-center"
            style={{ borderColor: 'var(--primary-100)' }}
          >
            <div
              className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-4"
              style={{ background: 'linear-gradient(135deg, #ffa3cb 0%, #a78bfa 100%)' }}
            >
              <Heart className="w-12 h-12 text-white fill-white" />
            </div>
            <h2 className="mb-2" style={{ color: 'var(--primary-700)' }}>
              임신 {pregnancyDays}일차
            </h2>
            <p className="text-neutral-600">오늘도 건강한 하루 보내세요 💕</p>
            <div
              className="mt-6 pt-6 border-t-2"
              style={{ borderColor: 'var(--primary-100)' }}
            >
              <p className="text-sm text-neutral-500 mb-2">함께한 지</p>
              <div className="text-3xl" style={{ color: 'var(--primary-600)' }}>
                {pregnancyDays}일
              </div>
            </div>
          </div>
        )}

        {/* Welcome Message */}
        <div
          className="bg-white rounded-3xl shadow-lg p-6 mb-6 border-2"
          style={{
            borderColor: 'var(--secondary-100)',
            background: 'linear-gradient(135deg, rgba(255,255,255,1) 0%, rgba(237,233,254,0.3) 100%)',
          }}
        >
          <h3 className="mb-2" style={{ color: 'var(--secondary-700)' }}>
            안녕하세요{profile.nickname ? `, ${profile.nickname}님` : ''}!
          </h3>
          <p className="text-neutral-700">
            오늘도 하루맘과 함께 건강한{' '}
            {profile.user_type === 'pregnant'
              ? '임신 생활을'
              : profile.user_type === 'preparing'
              ? '임신 준비를'
              : '하루를'}{' '}
            해보세요. 매일 새로운 퀴즈와 유용한 정보가 준비되어 있어요! 🌸
          </p>
        </div>

        {/* Baby Illustration Card */}
        <div
          className="bg-white rounded-3xl shadow-lg p-8 mb-8 border-2 text-center"
          style={{
            borderColor: 'var(--accent-100)',
            background: 'linear-gradient(135deg, rgba(255,255,255,1) 0%, rgba(255,237,213,0.3) 100%)',
          }}
        >
          <div className="text-6xl mb-4">👶</div>
          <p className="text-neutral-600">
            우리 아기와 함께하는
            <br />
            소중한 순간들
          </p>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 gap-4">
          <Link href="/quiz">
            <button
              className="w-full bg-white rounded-2xl shadow-md p-6 border-2 transition-all hover:shadow-lg hover:scale-105 flex items-center gap-4"
              style={{ borderColor: 'var(--primary-200)' }}
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--primary-100)' }}
              >
                <BookOpen className="w-7 h-7" style={{ color: 'var(--primary-600)' }} />
              </div>
              <div className="text-left flex-1">
                <h3 className="mb-1" style={{ color: 'var(--primary-700)' }}>
                  퀴즈
                </h3>
                <p className="text-sm text-neutral-600">매일 새로운 임신 관련 퀴즈를 풀어보세요</p>
              </div>
            </button>
          </Link>

          <Link href="/checklist">
            <button
              className="w-full bg-white rounded-2xl shadow-md p-6 border-2 transition-all hover:shadow-lg hover:scale-105 flex items-center gap-4"
              style={{ borderColor: 'var(--secondary-200)' }}
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--secondary-100)' }}
              >
                <CheckSquare className="w-7 h-7" style={{ color: 'var(--secondary-600)' }} />
              </div>
              <div className="text-left flex-1">
                <h3 className="mb-1" style={{ color: 'var(--secondary-700)' }}>
                  체크리스트
                </h3>
                <p className="text-sm text-neutral-600">임신 준비 및 관리 체크리스트</p>
              </div>
            </button>
          </Link>

          <Link href="/tips">
            <button
              className="w-full bg-white rounded-2xl shadow-md p-6 border-2 transition-all hover:shadow-lg hover:scale-105 flex items-center gap-4"
              style={{ borderColor: 'var(--accent-200)' }}
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--accent-100)' }}
              >
                <Lightbulb className="w-7 h-7" style={{ color: 'var(--accent-600)' }} />
              </div>
              <div className="text-left flex-1">
                <h3 className="mb-1" style={{ color: 'var(--accent-700)' }}>
                  팁/정보
                </h3>
                <p className="text-sm text-neutral-600">주차별 유용한 팁과 정보 모음</p>
              </div>
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}
