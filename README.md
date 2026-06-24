# CloudNote (SaaS 구독형 노트 서비스)

CloudNote는 Next.js(App Router), TypeScript, Supabase, 토스페이먼츠(Toss Payments)를 활용하여 구축된 계층형 클린 아키텍처 기반의 SaaS 구독형 노트 서비스입니다.

---

## 🚀 주요 기능

1. **사용자 인증 (Supabase Auth)**
   - 이메일 가입 및 로그인 프로세스 제공
   - 미들웨어를 통한 라우트 보호 및 사용자 세션 상태 유지
2. **노트 관리 (Note Management)**
   - 텍스트 노트 작성, 상세 보기, 수정 및 삭제
   - 리치 에디터와 태그 추가 기능 제공
3. **토스페이먼츠 정기 결제 (Toss Payments Billing)**
   - 카드 등록을 통한 빌링키(Billing Key) 발급
   - 요금제 변경(PRO / ENTERPRISE) 및 첫 결제 연동
4. **일괄 정기 결제 배치 시스템 (Vercel Cron Job)**
   - `/api/cron` 엔드포인트를 통해 오늘 정기 결제 대상인 구독 유저들을 일괄 결제 승인하는 배치 프로세스 구축
   - 결제 주기 연장 및 실패 건 로깅
5. **구독 상태 관리 및 해지 예약**
   - 대시보드를 통해 다음 결제일, 결제 금액, 사용량(노트 수, 용량, AI 요약 횟수) 직관적 시각화
   - 구독 취소 시 빌링키가 즉시 무효화되지만, 이번 달 결제 만료일까지는 서비스 권한이 유지되는 '해지 예약' 기능 제공

---

## 🏛️ 아키텍처 구조 (Clean Architecture)

본 프로젝트는 의존성 역전 원칙(DIP)을 준수하고, 프레임워크나 외부 서비스가 변경되더라도 비즈니스 로직을 안전하게 격리하기 위해 **클린 아키텍처**를 채택했습니다.

```text
src/
├── domain/               # [도메인 계층] 핵심 비즈니스 로직 (순수 TypeScript)
│   ├── entities/         # 핵심 데이터 모델 (예: Note, Subscription, User)
│   ├── use-cases/        # 비즈니스 시나리오/유즈케이스 구현체
│   └── repositories/     # 데이터 접근 인터페이스 (추상화만 존재)
│
├── data/                 # [데이터 계층] 데이터 획득 및 인프라 구현 (외부 라이브러리 사용 가능)
│   ├── api/              # API Client (Supabase 클라이언트 등)
│   ├── dto/              # API 응답/요청 데이터 구조 (Data Transfer Object)
│   ├── mappers/          # DTO <-> Entity 상호 변환기
│   └── repositories/     # domain/repositories 인터페이스의 실제 구현체 (Supabase 쿼리 포함)
│
├── presentation/         # [UI 계층] 사용자 인터페이스 및 상태 관리
│   ├── components/       # 공통 UI 컴포넌트 (SideNavBar, Footer, UsageStatBar 등)
│   ├── hooks/            # UI 이벤트 처리 및 상태 전환용 Custom Hooks (useDashboard, usePaymentWidget 등)
│   └── stores/           # 전역 상태 관리
│
└── app/                  # [Next.js App Router] 라우팅 및 렌더링 진입점
```

---

## 🛠️ 기술 스택

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database / Auth**: Supabase
- **Payment Gateway**: Toss Payments (Billing API)
- **Styling**: Tailwind CSS
- **Test Framework**: Vitest (TDD 방법론을 통한 배치 결제 로직 설계 및 테스트 코드 작성)

---

## ⚙️ 환경 변수 설정 (`.env.local`)

로컬 개발 환경에서 애플리케이션을 구동하기 위해서는 아래의 환경 변수 설정이 필요합니다.

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Toss Payments API Keys
NEXT_PUBLIC_TOSS_CLIENT_KEY=your_toss_client_key
TOSS_SECRET_KEY=your_toss_secret_key

# Vercel Cron Secret (Optional, for Production Security)
CRON_SECRET=your_cron_secret
```

---

## 📦 시작하기

### 1. 패키지 설치
```bash
npm install
```

### 2. 로컬 개발 서버 실행
```bash
npm run dev
```
개발 서버가 시작되면 [http://localhost:3000](http://localhost:3000)에서 서비스를 확인할 수 있습니다.

### 3. 테스트 코드 실행
```bash
npm run test
```

---

## ⏰ Vercel Cron Job 설정

매일 한국 시간 오후 6시에 정기 결제를 자동 실행하도록 구성하려면, `vercel.json` 파일에 아래와 같이 구성합니다 (이미 루트 경로에 설정되어 있습니다).

```json
{
  "crons": [
    {
      "path": "/api/cron",
      "schedule": "0 9 * * *"
    }
  ]
}
```
*Vercel Cron은 UTC 기준이므로, KST(한국 표준시) 18:00은 UTC 기준 09:00(`0 9 * * *`)으로 스케줄링되었습니다.*
