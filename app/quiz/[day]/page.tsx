'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Quiz } from '@/types/database.types'
import Link from 'next/link'
import html2canvas from 'html2canvas'

export default function QuizDetailPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const day = parseInt(params.day as string)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [loadingData, setLoadingData] = useState(true)
  const [selectedAnswer, setSelectedAnswer] = useState<string>('')
  const [submitted, setSubmitted] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [copied, setCopied] = useState(false)
  const resultRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      loadQuiz()
    }
  }, [user, day])

  const loadQuiz = async () => {
    try {
      const { data, error } = await supabase
        .from('quizzes')
        .select('*')
        .eq('day', day)
        .single()

      if (error) throw error
      setQuiz(data)
    } catch (error) {
      console.error('Error loading quiz:', error)
    } finally {
      setLoadingData(false)
    }
  }

  const handleSubmit = async () => {
    if (!selectedAnswer || !quiz || !user) return

    const correct = selectedAnswer === quiz.answer
    setIsCorrect(correct)
    setSubmitted(true)

    // 답변 저장
    try {
      await supabase.from('quiz_answers').insert({
        user_id: user.id,
        quiz_id: quiz.id,
        user_answer: selectedAnswer,
        is_correct: correct,
      })
    } catch (error) {
      console.error('Error saving answer:', error)
    }
  }

  const handleShare = async () => {
    if (!resultRef.current) return

    try {
      const canvas = await html2canvas(resultRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
      })

      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({
                'image/png': blob
              })
            ])
            setCopied(true)
            setTimeout(() => setCopied(false), 3000) // 3초 후 원래대로
          } catch (err) {
            console.error('클립보드 복사 실패:', err)
            alert('클립보드 복사에 실패했습니다.')
          }
        }
      })
    } catch (error) {
      console.error('Error capturing screenshot:', error)
    }
  }

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    )
  }

  if (!quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">퀴즈를 찾을 수 없습니다.</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, var(--cream) 0%, var(--mint) 100%)' }}>
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/quiz" className="inline-flex items-center text-gray-600 hover:text-purple-600 mb-4">
            ← 퀴즈 목록
          </Link>
          <div className="text-sm text-gray-600 mb-2">DAY {day}</div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--soft-purple)' }}>
            오늘의 퀴즈
          </h1>
        </div>

        {/* 퀴즈 카드 */}
        <div ref={resultRef} className="rounded-3xl shadow-lg p-8 mb-6" style={{ backgroundColor: '#ffffff' }}>
          {/* 문제 */}
          <div className="mb-6">
            <div className="flex items-start gap-3 mb-4">
              <div className="text-2xl">❓</div>
              <div className="flex-1">
                <div className="text-sm mb-2" style={{ color: '#6b7280' }}>
                  {quiz.type === 'ox' ? 'O/X 문제' : '3지선다'}
                </div>
                <p className="text-lg font-medium leading-relaxed" style={{ color: '#1f2937' }}>{quiz.question}</p>
              </div>
            </div>
          </div>

          {/* 답변 선택 */}
          {!submitted && (
            <div className="space-y-3 mb-6">
              {quiz.type === 'ox' ? (
                <>
                  <button
                    onClick={() => setSelectedAnswer('O')}
                    className={`w-full p-4 rounded-2xl text-left transition-all ${
                      selectedAnswer === 'O'
                        ? 'bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-300'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <span className="font-semibold">O (맞다)</span>
                  </button>
                  <button
                    onClick={() => setSelectedAnswer('X')}
                    className={`w-full p-4 rounded-2xl text-left transition-all ${
                      selectedAnswer === 'X'
                        ? 'bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-300'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <span className="font-semibold">X (틀리다)</span>
                  </button>
                </>
              ) : (
                quiz.options?.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedAnswer(String(index + 1))}
                    className={`w-full p-4 rounded-2xl text-left transition-all ${
                      selectedAnswer === String(index + 1)
                        ? 'bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-300'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <span className="font-semibold">{index + 1}. {option}</span>
                  </button>
                ))
              )}
            </div>
          )}

          {/* 결과 */}
          {submitted && (
            <div className="space-y-4">
              <div
                className="p-6 rounded-2xl border-2"
                style={{
                  backgroundColor: isCorrect ? '#f0fdf4' : '#fef2f2',
                  borderColor: isCorrect ? '#86efac' : '#fca5a5',
                }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="text-3xl">{isCorrect ? '🎉' : '😢'}</div>
                  <div className="text-xl font-bold" style={{ color: isCorrect ? '#10b981' : '#ef4444' }}>
                    {isCorrect ? '정답입니다!' : '아쉽네요!'}
                  </div>
                </div>
                <div style={{ color: '#4b5563' }}>
                  정답: <span className="font-semibold">{quiz.answer}</span>
                </div>
              </div>

              <div className="p-6 rounded-2xl" style={{ backgroundColor: '#f3f0ff' }}>
                <div className="flex items-start gap-3">
                  <div className="text-2xl">💡</div>
                  <div className="flex-1">
                    <div className="font-semibold mb-2" style={{ color: '#b5a7d5' }}>
                      해설
                    </div>
                    <p className="leading-relaxed" style={{ color: '#4b5563' }}>{quiz.explanation}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 버튼 */}
        <div className="space-y-3">
          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={!selectedAnswer}
              className="w-full py-4 rounded-2xl font-semibold text-white transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, var(--soft-purple) 0%, var(--pink) 100%)' }}
            >
              제출하기
            </button>
          ) : (
            <>
              <button
                onClick={handleShare}
                className="w-full py-4 rounded-2xl font-semibold text-white transition-all"
                style={{
                  background: copied
                    ? 'linear-gradient(135deg, #10b981 0%, #34d399 100%)'
                    : 'linear-gradient(135deg, #b5a7d5 0%, #ffd4e5 100%)'
                }}
              >
                {copied ? '✓ 클립보드에 복사됨!' : '📋 클립보드에 복사'}
              </button>
              <Link href="/quiz">
                <button className="w-full py-4 rounded-2xl font-semibold bg-gray-100 hover:bg-gray-200 transition-all">
                  퀴즈 목록으로
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
