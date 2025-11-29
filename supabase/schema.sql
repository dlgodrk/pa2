-- 사용자 프로필 테이블
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  pregnancy_start_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 프로필 RLS (Row Level Security) 활성화
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 프로필 정책: 사용자는 자신의 데이터만 조회/수정 가능
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- 퀴즈 문제 테이블
CREATE TABLE IF NOT EXISTS quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day INTEGER UNIQUE NOT NULL CHECK (day >= 1 AND day <= 21),
  question TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('ox', 'multiple_choice')),
  options JSONB, -- 3지선다의 경우 선택지 저장
  answer TEXT NOT NULL,
  explanation TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 퀴즈 RLS: 모든 사용자가 읽기 가능
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view quizzes" ON quizzes
  FOR SELECT USING (true);

-- 퀴즈 답변 기록 테이블
CREATE TABLE IF NOT EXISTS quiz_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE NOT NULL,
  user_answer TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  answered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, quiz_id, answered_at) -- 같은 날 같은 문제는 하나의 답변만
);

-- 퀴즈 답변 RLS: 사용자는 자신의 답변만 조회/생성
ALTER TABLE quiz_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own answers" ON quiz_answers
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own answers" ON quiz_answers
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 체크리스트 항목 테이블
CREATE TABLE IF NOT EXISTS checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  order_num INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 체크리스트 RLS: 모든 사용자가 읽기 가능
ALTER TABLE checklists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view checklists" ON checklists
  FOR SELECT USING (true);

-- 사용자별 체크리스트 상태 테이블
CREATE TABLE IF NOT EXISTS user_checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  checklist_id UUID REFERENCES checklists(id) ON DELETE CASCADE NOT NULL,
  is_checked BOOLEAN DEFAULT false,
  checked_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, checklist_id)
);

-- 사용자 체크리스트 RLS: 사용자는 자신의 체크리스트만 조회/수정
ALTER TABLE user_checklists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own checklists" ON user_checklists
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own checklists" ON user_checklists
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own checklists" ON user_checklists
  FOR UPDATE USING (auth.uid() = user_id);

-- 팁/정보 테이블
CREATE TABLE IF NOT EXISTS tips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  week INTEGER NOT NULL CHECK (week >= 1),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  order_num INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 팁 RLS: 모든 사용자가 읽기 가능
ALTER TABLE tips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view tips" ON tips
  FOR SELECT USING (true);

-- 회원가입 시 자동으로 프로필 생성하는 트리거 함수
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 트리거 생성
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- updated_at 자동 업데이트 함수
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- profiles 테이블에 updated_at 트리거 적용
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- user_checklists 테이블에 updated_at 트리거 적용
DROP TRIGGER IF EXISTS update_user_checklists_updated_at ON user_checklists;
CREATE TRIGGER update_user_checklists_updated_at
  BEFORE UPDATE ON user_checklists
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
