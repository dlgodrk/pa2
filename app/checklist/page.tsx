'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Checklist, UserChecklist } from '@/types/database.types'
import Link from 'next/link'

export default function ChecklistPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [checklists, setChecklists] = useState<Checklist[]>([])
  const [userChecklists, setUserChecklists] = useState<UserChecklist[]>([])
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  const loadData = async () => {
    try {
      // 체크리스트 항목 로드
      const { data: checklistData, error: checklistError } = await supabase
        .from('checklists')
        .select('*')
        .order('order_num', { ascending: true })

      if (checklistError) throw checklistError
      setChecklists(checklistData || [])

      // 사용자 체크리스트 상태 로드
      const { data: userChecklistData, error: userChecklistError } = await supabase
        .from('user_checklists')
        .select('*')
        .eq('user_id', user?.id)

      if (userChecklistError) throw userChecklistError
      setUserChecklists(userChecklistData || [])
    } catch (error) {
      console.error('Error loading checklist:', error)
    } finally {
      setLoadingData(false)
    }
  }

  const handleToggle = async (checklistId: string) => {
    if (!user) return

    const existingUserChecklist = userChecklists.find((uc) => uc.checklist_id === checklistId)

    try {
      if (existingUserChecklist) {
        // 토글
        const newIsChecked = !existingUserChecklist.is_checked
        const { error } = await supabase
          .from('user_checklists')
          .update({
            is_checked: newIsChecked,
            checked_at: newIsChecked ? new Date().toISOString() : null,
          })
          .eq('id', existingUserChecklist.id)

        if (error) throw error

        setUserChecklists(
          userChecklists.map((uc) =>
            uc.id === existingUserChecklist.id
              ? { ...uc, is_checked: newIsChecked, checked_at: newIsChecked ? new Date().toISOString() : null }
              : uc
          )
        )
      } else {
        // 새로 생성
        const { data, error } = await supabase
          .from('user_checklists')
          .insert({
            user_id: user.id,
            checklist_id: checklistId,
            is_checked: true,
            checked_at: new Date().toISOString(),
          })
          .select()
          .single()

        if (error) throw error
        setUserChecklists([...userChecklists, data])
      }
    } catch (error) {
      console.error('Error toggling checklist:', error)
    }
  }

  const isChecked = (checklistId: string) => {
    const userChecklist = userChecklists.find((uc) => uc.checklist_id === checklistId)
    return userChecklist?.is_checked || false
  }

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    )
  }

  const completedCount = userChecklists.filter((uc) => uc.is_checked).length
  const totalCount = checklists.length

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, var(--cream) 0%, var(--lavender) 100%)' }}>
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <Link href="/dashboard" className="inline-flex items-center text-gray-600 hover:text-purple-600 mb-4">
            ← 돌아가기
          </Link>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--soft-purple)' }}>
            체크리스트
          </h1>
          <p className="text-gray-600">임신 준비 사항을 체크해보세요!</p>
        </div>

        {/* 진행률 */}
        <div className="bg-white rounded-3xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-700">진행률</span>
            <span className="text-sm font-bold" style={{ color: 'var(--soft-purple)' }}>
              {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="h-3 rounded-full transition-all"
              style={{
                width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%`,
                background: 'linear-gradient(90deg, var(--soft-purple) 0%, var(--pink) 100%)',
              }}
            />
          </div>
          <div className="mt-2 text-center text-sm text-gray-600">
            {completedCount} / {totalCount} 완료
          </div>
        </div>

        {/* 체크리스트 항목 */}
        <div className="space-y-3">
          {checklists.map((checklist) => (
            <div key={checklist.id} className="bg-white rounded-2xl shadow p-5 hover:shadow-lg transition-all">
              <label className="flex items-start gap-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isChecked(checklist.id)}
                  onChange={() => handleToggle(checklist.id)}
                  className="w-6 h-6 mt-1 rounded-lg border-2 border-gray-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                />
                <div className="flex-1">
                  <div className={`font-semibold mb-1 ${isChecked(checklist.id) ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                    {checklist.title}
                  </div>
                  {checklist.description && (
                    <p className={`text-sm ${isChecked(checklist.id) ? 'text-gray-400' : 'text-gray-600'}`}>
                      {checklist.description}
                    </p>
                  )}
                </div>
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
