'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { QuizAnswer } from '@/types/database.types'
import Link from 'next/link'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay } from 'date-fns'
import { ko } from 'date-fns/locale'

export default function QuizPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [quizAnswers, setQuizAnswers] = useState<QuizAnswer[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [showStats, setShowStats] = useState(false)
  const [currentDate] = useState(new Date())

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

  const isQuizCompletedOnDate = (date: Date) => {
    return quizAnswers.some((answer) => {
      const answerDate = new Date(answer.answered_at)
      return isSameDay(answerDate, date)
    })
  }

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    )
  }

  // 달력 데이터 생성
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startDayOfWeek = getDay(monthStart)

  const weekDays = ['일', '월', '화', '수', '목', '금', '토']

  return (
    <div className="min-h-screen pb-24" style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #e9d5ff 100%)' }}>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/dashboard" className="inline-flex items-center text-gray-600 hover:text-purple-600 mb-4">
            ← 돌아가기
          </Link>
          <h1 className="text-2xl font-bold mb-2 text-center" style={{ color: '#a78bfa' }}>
            하루 한문제로 더 좋은 부모 되기
          </h1>
          <p className="text-gray-600 text-center">매일 퀴즈를 풀고 도장을 모아보세요!</p>
        </div>

        {/* 달력 */}
        <div className="bg-white rounded-3xl shadow-lg p-6 mb-6">
          {/* 월 표시 */}
          <div className="text-center mb-4">
            <h2 className="text-xl font-bold" style={{ color: '#a78bfa' }}>
              {format(currentDate, 'yyyy년 M월', { locale: ko })}
            </h2>
          </div>

          {/* 요일 헤더 */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {weekDays.map((day) => (
              <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* 날짜 그리드 */}
          <div className="grid grid-cols-7 gap-2">
            {/* 빈 칸 (월 시작 전) */}
            {Array.from({ length: startDayOfWeek }).map((_, index) => (
              <div key={`empty-${index}`} className="aspect-square" />
            ))}

            {/* 실제 날짜들 */}
            {daysInMonth.map((date) => {
              const dayNumber = format(date, 'd')
              const isToday = isSameDay(date, new Date())
              const isCompleted = isQuizCompletedOnDate(date)

              return (
                <Link key={date.toString()} href={`/quiz/${dayNumber}`}>
                  <div
                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all relative ${
                      isToday
                        ? 'bg-gradient-to-br from-purple-200 to-pink-200 ring-2 ring-purple-400'
                        : isCompleted
                        ? 'bg-gradient-to-br from-purple-50 to-pink-50'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className={`text-lg font-semibold ${isToday ? 'text-purple-700' : 'text-gray-700'}`}>
                      {dayNumber}
                    </div>
                    {isCompleted && (
                      <div className="absolute bottom-1 text-xl">
                        {Math.random() > 0.5 ? '👣' : '❤️'}
                      </div>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>

        {/* 퀴즈 기록 보기 버튼 */}
        <div className="mb-4">
          <button
            onClick={() => setShowStats(!showStats)}
            className="w-full py-3 rounded-2xl font-semibold text-white transition-all"
            style={{ background: 'linear-gradient(135deg, #a78bfa 0%, #f9a8d4 100%)' }}
          >
            {showStats ? '퀴즈 기록 숨기기' : '퀴즈 기록 보기'}
          </button>
        </div>

        {/* 통계 (조건부 렌더링) */}
        {showStats && (
          <div className="bg-white rounded-3xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4" style={{ color: '#a78bfa' }}>
              나의 퀴즈 기록
            </h2>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold" style={{ color: '#a78bfa' }}>
                  {quizAnswers.length}
                </div>
                <div className="text-sm text-gray-600 mt-1">푼 문제</div>
              </div>
              <div>
                <div className="text-3xl font-bold" style={{ color: '#a78bfa' }}>
                  {quizAnswers.filter((a) => a.is_correct).length}
                </div>
                <div className="text-sm text-gray-600 mt-1">정답</div>
              </div>
              <div>
                <div className="text-3xl font-bold" style={{ color: '#a78bfa' }}>
                  {quizAnswers.length > 0
                    ? Math.round((quizAnswers.filter((a) => a.is_correct).length / quizAnswers.length) * 100)
                    : 0}
                  %
                </div>
                <div className="text-sm text-gray-600 mt-1">정답률</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
