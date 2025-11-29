'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [userType, setUserType] = useState<'pregnant' | 'preparing' | 'other'>('pregnant')
  const [pregnancyStartDate, setPregnancyStartDate] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn, signUp } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isLogin) {
        const { error } = await signIn(email, password)
        if (error) {
          setError('로그인에 실패했습니다. 이메일과 비밀번호를 확인해주세요.')
        } else {
          router.push('/dashboard')
        }
      } else {
        if (!nickname) {
          setError('닉네임을 입력해주세요.')
          setLoading(false)
          return
        }
        if (userType === 'pregnant' && !pregnancyStartDate) {
          setError('마지막 생리 시작일을 선택해주세요.')
          setLoading(false)
          return
        }

        const { error } = await signUp({
          email,
          password,
          nickname,
          userType,
          pregnancyStartDate: userType === 'pregnant' ? pregnancyStartDate : undefined,
          dueDate: userType === 'pregnant' ? dueDate : undefined,
        })

        if (error) {
          setError('회원가입에 실패했습니다. 다시 시도해주세요.')
        } else {
          router.push('/dashboard')
        }
      }
    } catch (err) {
      setError('오류가 발생했습니다. 다시 시도해주세요.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, var(--lavender) 0%, var(--cream) 100%)' }}>
      <div className="max-w-md w-full">
        <div className="bg-white rounded-3xl shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--soft-purple)' }}>
              {isLogin ? '로그인' : '회원가입'}
            </h1>
            <p className="text-gray-600">
              {isLogin ? '다시 만나서 반가워요!' : '환영합니다!'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                이메일
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-300"
                placeholder="example@email.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                비밀번호
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-300"
                placeholder="••••••••"
              />
            </div>

            {!isLogin && (
              <>
                <div>
                  <label htmlFor="nickname" className="block text-sm font-medium text-gray-700 mb-2">
                    닉네임
                  </label>
                  <input
                    id="nickname"
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    required={!isLogin}
                    className="w-full px-4 py-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-300"
                    placeholder="사용하실 닉네임을 입력해주세요"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    사용자 유형
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center p-3 rounded-2xl border border-gray-300 cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        name="userType"
                        value="pregnant"
                        checked={userType === 'pregnant'}
                        onChange={(e) => setUserType(e.target.value as 'pregnant')}
                        className="mr-3"
                      />
                      <span>임산부</span>
                    </label>
                    <label className="flex items-center p-3 rounded-2xl border border-gray-300 cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        name="userType"
                        value="preparing"
                        checked={userType === 'preparing'}
                        onChange={(e) => setUserType(e.target.value as 'preparing')}
                        className="mr-3"
                      />
                      <span>임신 준비중</span>
                    </label>
                    <label className="flex items-center p-3 rounded-2xl border border-gray-300 cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        name="userType"
                        value="other"
                        checked={userType === 'other'}
                        onChange={(e) => setUserType(e.target.value as 'other')}
                        className="mr-3"
                      />
                      <span>기타</span>
                    </label>
                  </div>
                </div>

                {userType === 'pregnant' && (
                  <>
                    <div>
                      <label htmlFor="pregnancyStartDate" className="block text-sm font-medium text-gray-700 mb-2">
                        마지막 생리 시작일
                      </label>
                      <input
                        id="pregnancyStartDate"
                        type="date"
                        value={pregnancyStartDate}
                        onChange={(e) => setPregnancyStartDate(e.target.value)}
                        required={userType === 'pregnant'}
                        className="w-full px-4 py-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-300"
                      />
                    </div>

                    <div>
                      <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-2">
                        출산 예정일 (선택사항)
                      </label>
                      <input
                        id="dueDate"
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-300"
                      />
                    </div>
                  </>
                )}
              </>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-2xl font-semibold text-white transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, var(--soft-purple) 0%, var(--pink) 100%)' }}
            >
              {loading ? '처리 중...' : isLogin ? '로그인' : '회원가입'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin)
                setError('')
              }}
              className="text-sm text-gray-600 hover:text-purple-600 transition-colors"
            >
              {isLogin ? '계정이 없으신가요? 회원가입' : '이미 계정이 있으신가요? 로그인'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
