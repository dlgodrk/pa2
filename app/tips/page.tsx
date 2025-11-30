'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Tip } from '@/types/database.types'
import Link from 'next/link'
import { ArrowLeft, Calendar } from 'lucide-react'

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
    <div className="min-h-screen p-4 pb-24">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard">
            <button
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:opacity-80"
              style={{ background: 'var(--primary-100)', color: 'var(--primary-600)' }}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Link>
          <h1 style={{ color: 'var(--primary-700)' }}>팁/정보</h1>
        </div>

        {/* Week Filter */}
        <div
          className="bg-white rounded-3xl shadow-lg p-4 mb-6 border-2"
          style={{ borderColor: 'var(--primary-100)' }}
        >
          <div className="flex items-center gap-2 mb-3 px-2">
            <Calendar className="w-5 h-5" style={{ color: 'var(--primary-600)' }} />
            <span className="text-sm" style={{ color: 'var(--primary-700)' }}>
              주차별 필터
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setSelectedWeek(null)}
              className="px-4 py-2 rounded-xl whitespace-nowrap transition-all flex-shrink-0"
              style={{
                background:
                  selectedWeek === null
                    ? 'linear-gradient(135deg, #fe6aa8 0%, #a78bfa 100%)'
                    : 'var(--primary-50)',
                color: selectedWeek === null ? 'white' : 'var(--primary-600)',
                border: selectedWeek === null ? 'none' : '2px solid var(--primary-200)',
              }}
            >
              전체
            </button>
            {weeks.map((week) => (
              <button
                key={week}
                onClick={() => setSelectedWeek(week)}
                className="px-4 py-2 rounded-xl whitespace-nowrap transition-all flex-shrink-0"
                style={{
                  background:
                    selectedWeek === week
                      ? 'linear-gradient(135deg, #fe6aa8 0%, #a78bfa 100%)'
                      : 'var(--primary-50)',
                  color: selectedWeek === week ? 'white' : 'var(--primary-600)',
                  border: selectedWeek === week ? 'none' : '2px solid var(--primary-200)',
                }}
              >
                {week}주차
              </button>
            ))}
          </div>
        </div>

        {/* Tips List */}
        <div className="space-y-4">
          {filteredTips.map((tip) => (
            <div
              key={tip.id}
              className="bg-white rounded-3xl shadow-lg p-6 border-2 transition-all hover:shadow-xl"
              style={{ borderColor: 'var(--primary-100)' }}
            >
              <div className="flex items-start gap-4">
                {/* Emoji */}
                <div className="text-4xl flex-shrink-0">💡</div>

                {/* Content */}
                <div className="flex-1">
                  {/* Week Badge */}
                  <div
                    className="inline-block px-3 py-1 rounded-lg mb-3"
                    style={{ background: 'var(--secondary-100)', color: 'var(--secondary-700)' }}
                  >
                    <span className="text-sm">{tip.week}주차</span>
                  </div>

                  {/* Title */}
                  <h3 className="mb-2" style={{ color: 'var(--primary-700)' }}>
                    {tip.title}
                  </h3>

                  {/* Content */}
                  <p className="text-neutral-700 leading-relaxed whitespace-pre-line">
                    {tip.content}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredTips.length === 0 && (
          <div
            className="bg-white rounded-3xl shadow-lg p-12 text-center border-2"
            style={{ borderColor: 'var(--primary-100)' }}
          >
            <div className="text-6xl mb-4">📝</div>
            <h3 className="mb-2" style={{ color: 'var(--neutral-600)' }}>
              해당 주차의 팁이 없습니다
            </h3>
            <p className="text-neutral-500">다른 주차를 선택해보세요.</p>
          </div>
        )}
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  )
}
