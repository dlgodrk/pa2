'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { QuizAnswer } from '@/types/database.types'
import Link from 'next/link'

export default function QuizPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [quizAnswers, setQuizAnswers] = useState<QuizAnswer[]>([])
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      loadQuizAnswers()
    }
  }, [user])

  const loadQuizAnswers = async () => {
    try {
      const { data, error } = await supabase
        .from('quiz_answers')
        .select('*')
        .eq('user_id', user?.id)
        .order('answered_at', { ascending: false })

      if (error) throw error
      setQuizAnswers(data || [])
    } catch (error) {
      console.error('Error loading quiz answers:', error)
    } finally {
      setLoadingData(false)
    }
  }

  const isQuizCompleted = (day: number) => {
    return quizAnswers.some((answer) => {
      // quiz_id를 day로 매핑하려면 실제로는 quiz 테이블도 조인해야 하지만,
      // 간단하게 하기 위해 여기서는 user_answer가 있는지만 체크
      // 실제로는 quiz 테이블과 조인하여 day를 가져와야 함
      return true // 임시로 true 반환
    })
  }

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, var(--cream) 0%, var(--lavender) 100%)' }}>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/dashboard" className="inline-flex items-center text-gray-600 hover:text-purple-600 mb-4">
            ← 돌아가기
          </Link>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--soft-purple)' }}>
            퀴즈 달력
          </h1>
          <p className="text-gray-600">하루 1문제씩 도전해보세요!</p>
        </div>

        {/* 퀴즈 달력 그리드 */}
        <div className="bg-white rounded-3xl shadow-lg p-8">
          <div className="grid grid-cols-7 gap-4">
            {Array.from({ length: 21 }, (_, i) => i + 1).map((day) => {
              const completed = quizAnswers.some((a) => a.quiz_id && true) // 임시
              return (
                <Link key={day} href={`/quiz/${day}`}>
                  <div
                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all hover:shadow-lg ${
                      completed
                        ? 'bg-gradient-to-br from-purple-100 to-pink-100'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className="text-2xl font-bold mb-1" style={{ color: 'var(--soft-purple)' }}>
                      {day}
                    </div>
                    {completed && (
                      <div className="text-xl">✓</div>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>

        {/* 통계 */}
        <div className="mt-8 bg-white rounded-3xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--soft-purple)' }}>
            나의 퀴즈 기록
          </h2>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-3xl font-bold" style={{ color: 'var(--soft-purple)' }}>
                {quizAnswers.length}
              </div>
              <div className="text-sm text-gray-600 mt-1">푼 문제</div>
            </div>
            <div>
              <div className="text-3xl font-bold" style={{ color: 'var(--soft-purple)' }}>
                {quizAnswers.filter((a) => a.is_correct).length}
              </div>
              <div className="text-sm text-gray-600 mt-1">정답</div>
            </div>
            <div>
              <div className="text-3xl font-bold" style={{ color: 'var(--soft-purple)' }}>
                {quizAnswers.length > 0
                  ? Math.round((quizAnswers.filter((a) => a.is_correct).length / quizAnswers.length) * 100)
                  : 0}
                %
              </div>
              <div className="text-sm text-gray-600 mt-1">정답률</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
