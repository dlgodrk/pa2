-- profiles 테이블에 새로운 컬럼 추가
-- Supabase 콘솔의 SQL Editor에서 실행하세요

-- 1. profiles 테이블에 nickname, user_type, due_date 컬럼 추가
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS nickname TEXT,
ADD COLUMN IF NOT EXISTS user_type TEXT CHECK (user_type IN ('pregnant', 'preparing', 'other')),
ADD COLUMN IF NOT EXISTS due_date DATE;

-- 2. 기존 사용자들의 user_type을 기본값으로 설정 (선택사항)
-- UPDATE profiles SET user_type = 'pregnant' WHERE user_type IS NULL;

-- 3. 인덱스 추가 (성능 향상)
CREATE INDEX IF NOT EXISTS idx_profiles_user_type ON profiles(user_type);

-- 완료!
-- 이제 앱에서 회원가입 시 nickname, user_type, due_date를 저장할 수 있습니다.
