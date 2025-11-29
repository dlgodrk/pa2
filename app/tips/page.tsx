'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Tip } from '@/types/database.types'
import Link from 'next/link'

export default function TipsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [tips, setTips] = useState<Tip[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      loadTips()
    }
  }, [user])

  const loadTips = async () => {
    try {
      const { data, error } = await supabase
        .from('tips')
        .select('*')
        .order('week', { ascending: true })
        .order('order_num', { ascending: true })

      if (error) throw error
      setTips(data || [])
    } catch (error) {
      console.error('Error loading tips:', error)
    } finally {
      setLoadingData(false)
    }
  }

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    )
  }

  const weeks = Array.from(new Set(tips.map((tip) => tip.week))).sort((a, b) => a - b)
  const filteredTips = selectedWeek ? tips.filter((tip) => tip.week === selectedWeek) : tips

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, var(--lavender) 0%, var(--cream) 100%)' }}>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/dashboard" className="inline-flex items-center text-gray-600 hover:text-purple-600 mb-4">
            ← 돌아가기
          </Link>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--soft-purple)' }}>
            팁/정보
          </h1>
          <p className="text-gray-600">주차별 임신 정보를 확인하세요</p>
        </div>

        {/* 주차 필터 */}
        <div className="bg-white rounded-3xl shadow-lg p-6 mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedWeek(null)}
              className={`px-4 py-2 rounded-full transition-all ${
                selectedWeek === null
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              전체
            </button>
            {weeks.map((week) => (
              <button
                key={week}
                onClick={() => setSelectedWeek(week)}
                className={`px-4 py-2 rounded-full transition-all ${
                  selectedWeek === week
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {week}주차
              </button>
            ))}
          </div>
        </div>

        {/* 팁 카드 리스트 */}
        <div className="space-y-4">
          {filteredTips.map((tip) => (
            <div key={tip.id} className="bg-white rounded-3xl shadow-lg p-8 hover:shadow-xl transition-shadow">
              <div className="flex items-start gap-4 mb-4">
                <div className="text-4xl">💡</div>
                <div className="flex-1">
                  <div className="inline-block px-3 py-1 rounded-full text-sm font-medium mb-3" style={{ background: 'var(--lavender)', color: 'var(--soft-purple)' }}>
                    {tip.week}주차
                  </div>
                  <h3 className="text-xl font-bold mb-3" style={{ color: 'var(--soft-purple)' }}>
                    {tip.title}
                  </h3>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {tip.content}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {filteredTips.length === 0 && (
            <div className="bg-white rounded-3xl shadow-lg p-8 text-center text-gray-600">
              해당 주차의 정보가 아직 없습니다.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
