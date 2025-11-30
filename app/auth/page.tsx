'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Heart, Baby, User, Mail, Lock } from 'lucide-react'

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
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4"
            style={{ background: 'linear-gradient(135deg, #ffa3cb 0%, #a78bfa 100%)' }}
          >
            <Heart className="w-10 h-10 text-white fill-white" />
          </div>
          <h1 className="text-3xl mb-2" style={{ color: 'var(--primary-600)' }}>
            하루맘
          </h1>
          <p className="text-neutral-600">매일매일 함께하는 임신 케어</p>
        </div>

        {/* Form Card */}
        <div
          className="bg-white rounded-3xl shadow-xl p-8 border-2"
          style={{ borderColor: 'var(--primary-100)' }}
        >
          <h2 className="text-center mb-6" style={{ color: 'var(--primary-700)' }}>
            {isLogin ? '로그인' : '회원가입'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block mb-2 text-sm" style={{ color: 'var(--neutral-700)' }}>
                이메일
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
                  style={{ color: 'var(--primary-400)' }}
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="이메일을 입력하세요"
                  required
                  className="w-full pl-11 pr-4 py-3 border-2 rounded-xl outline-none transition-all"
                  style={{ borderColor: 'var(--primary-200)' }}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--primary-400)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--primary-200)')}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block mb-2 text-sm" style={{ color: 'var(--neutral-700)' }}>
                비밀번호
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
                  style={{ color: 'var(--primary-400)' }}
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="비밀번호를 입력하세요"
                  required
                  className="w-full pl-11 pr-4 py-3 border-2 rounded-xl outline-none transition-all"
                  style={{ borderColor: 'var(--primary-200)' }}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--primary-400)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--primary-200)')}
                />
              </div>
            </div>

            {/* Signup only fields */}
            {!isLogin && (
              <>
                {/* Nickname */}
                <div>
                  <label className="block mb-2 text-sm" style={{ color: 'var(--neutral-700)' }}>
                    닉네임
                  </label>
                  <div className="relative">
                    <User
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
                      style={{ color: 'var(--primary-400)' }}
                    />
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="닉네임을 입력하세요"
                      required={!isLogin}
                      className="w-full pl-11 pr-4 py-3 border-2 rounded-xl outline-none transition-all"
                      style={{ borderColor: 'var(--primary-200)' }}
                      onFocus={(e) => (e.target.style.borderColor = 'var(--primary-400)')}
                      onBlur={(e) => (e.target.style.borderColor = 'var(--primary-200)')}
                    />
                  </div>
                </div>

                {/* User Type */}
                <div>
                  <label className="block mb-2 text-sm" style={{ color: 'var(--neutral-700)' }}>
                    사용자 유형
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setUserType('pregnant')}
                      className="py-3 px-3 rounded-xl border-2 transition-all"
                      style={{
                        borderColor:
                          userType === 'pregnant' ? 'var(--primary-500)' : 'var(--primary-200)',
                        background: userType === 'pregnant' ? 'var(--primary-50)' : 'white',
                        color:
                          userType === 'pregnant' ? 'var(--primary-700)' : 'var(--neutral-600)',
                      }}
                    >
                      임산부
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserType('preparing')}
                      className="py-3 px-3 rounded-xl border-2 transition-all"
                      style={{
                        borderColor:
                          userType === 'preparing' ? 'var(--primary-500)' : 'var(--primary-200)',
                        background: userType === 'preparing' ? 'var(--primary-50)' : 'white',
                        color:
                          userType === 'preparing' ? 'var(--primary-700)' : 'var(--neutral-600)',
                      }}
                    >
                      준비중
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserType('other')}
                      className="py-3 px-3 rounded-xl border-2 transition-all"
                      style={{
                        borderColor:
                          userType === 'other' ? 'var(--primary-500)' : 'var(--primary-200)',
                        background: userType === 'other' ? 'var(--primary-50)' : 'white',
                        color: userType === 'other' ? 'var(--primary-700)' : 'var(--neutral-600)',
                      }}
                    >
                      기타
                    </button>
                  </div>
                </div>

                {/* Last Period Date (only for pregnant) */}
                {userType === 'pregnant' && (
                  <div>
                    <label className="block mb-2 text-sm" style={{ color: 'var(--neutral-700)' }}>
                      마지막 생리 시작일
                    </label>
                    <input
                      type="date"
                      value={pregnancyStartDate}
                      onChange={(e) => setPregnancyStartDate(e.target.value)}
                      required={userType === 'pregnant'}
                      className="w-full px-4 py-3 border-2 rounded-xl outline-none transition-all"
                      style={{ borderColor: 'var(--primary-200)' }}
                      onFocus={(e) => (e.target.style.borderColor = 'var(--primary-400)')}
                      onBlur={(e) => (e.target.style.borderColor = 'var(--primary-200)')}
                    />
                  </div>
                )}

                {/* Due Date */}
                {userType === 'pregnant' && (
                  <div>
                    <label className="block mb-2 text-sm" style={{ color: 'var(--neutral-700)' }}>
                      출산 예정일 <span className="text-neutral-400">(선택사항)</span>
                    </label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full px-4 py-3 border-2 rounded-xl outline-none transition-all"
                      style={{ borderColor: 'var(--primary-200)' }}
                      onFocus={(e) => (e.target.style.borderColor = 'var(--primary-400)')}
                      onBlur={(e) => (e.target.style.borderColor = 'var(--primary-200)')}
                    />
                  </div>
                )}
              </>
            )}

            {/* Error Message */}
            {error && (
              <div
                className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm"
              >
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl text-white transition-all hover:opacity-90 mt-6 disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #fe6aa8 0%, #a78bfa 100%)' }}
            >
              {loading ? '처리 중...' : isLogin ? '로그인' : '회원가입'}
            </button>

            {/* Toggle Link */}
            <div className="text-center mt-4">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin)
                  setError('')
                }}
                className="text-sm"
                style={{ color: 'var(--primary-600)' }}
              >
                {isLogin ? '계정이 없으신가요? 회원가입' : '이미 계정이 있으신가요? 로그인'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
