# 임신 준비 앱

건강한 임신을 준비하는 예비 엄마를 위한 웹 애플리케이션입니다.

## 기술 스택

- **프레임워크**: Next.js 16 (React 19)
- **언어**: TypeScript
- **스타일링**: Tailwind CSS
- **데이터베이스**: Supabase
- **인증**: Supabase Auth
- **주요 라이브러리**:
  - html2canvas (퀴즈 결과 캡쳐)
  - date-fns (날짜 계산)

## 주요 기능

1. **회원가입/로그인** - Supabase Auth를 사용한 이메일 인증
2. **메인 대시보드** - 임신 일차 표시 및 주요 기능 접근
3. **퀴즈** - 하루 1문제씩 21일간의 임신 관련 퀴즈
   - O/X 문제 및 3지선다
   - 퀴즈 달력으로 진행 상황 확인
   - 결과 이미지로 저장 및 공유
4. **체크리스트** - 임신 준비 사항 체크
5. **임신주수 계산기** - 마지막 생리일 기준 주수 및 예정일 계산
6. **팁/정보** - 주차별 임신 정보 제공

## 설치 및 실행

### 1. 패키지 설치

```bash
npm install
```

### 2. Supabase 설정

#### 2.1 데이터베이스 스키마 생성

Supabase 대시보드에서 SQL Editor를 열고 다음 파일들을 순서대로 실행하세요:

1. `supabase/schema.sql` - 데이터베이스 테이블 및 정책 생성
2. `supabase/seed-quizzes.sql` - 퀴즈 데이터 삽입
3. `supabase/seed-data.sql` - 체크리스트 및 팁 데이터 삽입

#### 2.2 환경 변수 설정

`.env.local` 파일이 이미 생성되어 있습니다. 프로젝트 루트에 다음 내용이 포함되어 있는지 확인하세요:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 앱을 확인하세요.

## 프로젝트 구조

```
pa2/
├── app/                    # Next.js 앱 디렉토리
│   ├── auth/              # 로그인/회원가입
│   ├── dashboard/         # 메인 대시보드
│   ├── quiz/              # 퀴즈 기능
│   ├── checklist/         # 체크리스트
│   ├── calculator/        # 임신주수 계산기
│   └── tips/              # 팁/정보
├── contexts/              # React 컨텍스트
│   └── AuthContext.tsx    # 인증 컨텍스트
├── lib/                   # 유틸리티 라이브러리
│   └── supabase.ts        # Supabase 클라이언트
├── types/                 # TypeScript 타입 정의
│   └── database.types.ts  # 데이터베이스 타입
└── supabase/              # Supabase 스키마 및 시드 데이터
    ├── schema.sql         # 데이터베이스 스키마
    ├── seed-quizzes.sql   # 퀴즈 데이터
    └── seed-data.sql      # 체크리스트 및 팁 데이터
```

## 디자인 가이드

- **배경색**: 파스텔톤 (라벤더, 민트, 크림)
- **UI 요소**: 둥근 모서리, 그라데이션
- **아이콘**: 귀여운 이모지 스타일
- **분위기**: 편안하고 차분하며 따뜻한 느낌

## 빌드

```bash
npm run build
```

## 배포

Vercel, Netlify 등의 플랫폼에 배포할 수 있습니다. 환경 변수를 배포 플랫폼에서 설정하는 것을 잊지 마세요.
