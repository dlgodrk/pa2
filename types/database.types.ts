export interface Profile {
  id: string
  email: string
  nickname: string | null
  user_type: 'pregnant' | 'preparing' | 'other' | null
  pregnancy_start_date: string | null
  due_date: string | null
  created_at: string
  updated_at: string
}

export interface Quiz {
  id: string
  day: number
  question: string
  type: 'ox' | 'multiple_choice'
  options: string[] | null
  answer: string
  explanation: string
  created_at: string
}

export interface QuizAnswer {
  id: string
  user_id: string
  quiz_id: string
  user_answer: string
  is_correct: boolean
  answered_at: string
  created_at: string
}

export interface Checklist {
  id: string
  title: string
  description: string | null
  order_num: number
  created_at: string
}

export interface UserChecklist {
  id: string
  user_id: string
  checklist_id: string
  is_checked: boolean
  checked_at: string | null
  created_at: string
  updated_at: string
}

export interface Tip {
  id: string
  week: number
  title: string
  content: string
  order_num: number
  created_at: string
}
