# CloudNote 서비스 분석 및 설계 가이드 (Service Context)

이 문서는 `design` 폴더 내에 위치한 6개의 목업 HTML 디자인 파일(`landing.html`, `auth.html`, `note.html`, `payment.html`, `payment-done.html`, `dashboard.html`)을 상세히 분석하여 **CloudNote** 서비스의 전반적인 비즈니스 요구사항, 핵심 기능, 사용자 흐름(Flow), 그리고 개발 아키텍처 수립을 위한 데이터 모델링 방향을 기술합니다.

---

## 1. 서비스 개요
**CloudNote**는 개인과 팀을 위한 클라우드 기반의 미니멀리즘 노트 테이킹 및 협업 SaaS(Software as a Service) 애플리케이션입니다. 

*   **핵심 가치**: "당신의 아이디어를 클라우드에, 어디서든 메모하고 AI가 정리해드립니다."
*   **주요 차별점**:
    *   **클라우드 동기화**: 모든 기기에서 끊김 없는 실시간 동기화 지원.
    *   **AI 자동 정리**: 복잡하게 작성된 메모를 원클릭으로 정리하고 요약하는 인공지능 어시스턴트 기능.
    *   **강력한 조직화**: 폴더 기반 분류, 다중 태그 지정, 검색 기능 제공.
    *   **팀 협업**: 워크스페이스 공유 및 실시간 공동 편집(Enterprise).

---

## 2. 요금제 및 구독 체계 (Pricing System)

구독 모델을 기반으로 하는 SaaS로, 세 가지 티어(Tier)의 요금제를 제공합니다. 

> [!WARNING]
> **디자인 목업 파일 간 요금 정보 불일치 주의**
> 목업 파일별로 동일 플랜의 월 결제 금액이 다르게 표기되어 있습니다. 구현 시 기획서 기준으로 통일해야 합니다.
> *   **Pro 플랜 가격 불일치**: `landing.html` (9,900원) vs `payment.html` (8,900원) vs `payment-done.html` (12,000원)
> *   **Enterprise 플랜 가격 불일치**: `landing.html` (29,900원) vs `payment.html` (24,000원/유저)
> *   *본 설계 가이드에서는 결제 단계 화면인 `payment.html`에 명시된 금액을 기준으로 설명합니다.*

### 요금제 비교 테이블

| 요금제 | 월 구독료 (VAT 포함) | 메모 수 제한 | 스토리지 용량 | 기기 동기화 수 | 핵심 제공 기능 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Free** | ₩0 | 최대 100개 | 5GB | 1대 (혹은 2대) | 기본 텍스트 포맷팅 |
| **Pro** (추천) | ₩8,900 (또는 ₩9,900) | 무제한 | 10GB ~ 50GB | 무제한 | 고급 검색/태그 필터링, AI 자동 요약/정리 (월 100회), 오프라인 모드, 우선 이메일 지원 |
| **Enterprise** | ₩24,000 / 유저 (또는 ₩29,900) | 무제한 | 무제한 | 무제한 | Pro의 모든 기능 + 실시간 공동 편집, 워크스페이스 공유, 관리자 콘솔 및 보안 로그, 24/7 전담 지원 |

---

## 3. 화면별 상세 기능 및 UI 분석

### 3.1 랜딩 페이지 (`landing.html`)
사용자가 처음 진입하여 서비스 가치를 인지하고 회원 가입을 결심하는 첫 관문입니다.
*   **주요 UI 요소**:
    *   **헤더 내비게이션 바**: 로고(CloudNote), 메뉴(기능, 요금제, 소개), '로그인' 버튼.
    *   **히어로 섹션**: 헤드카피("당신의 아이디어를 클라우드에"), 서브카피, '무료로 시작하기' CTA(Call-To-Action) 버튼, '자세히 보기' 버튼, 3D 워크스페이스 그래픽 일러스트.
    *   **요금제 섹션**: Free, Pro (인기 배지 포함), Enterprise 플랜 비교 카드 및 가입 신청 버튼.
    *   **푸터**: 회사 저작권 표기, 개인정보 처리방침, 이용약관, 쿠키 정책 링크.

### 3.2 인증 페이지 (`auth.html`)
로그인 및 회원가입 처리를 담당하며 깔끔한 2분할 레이아웃을 사용합니다.
*   **주요 UI 요소**:
    *   **좌측 브랜드 영역(데스크톱)**: 브랜드 일러스트 배경 이미지, 핵심 메시지, "10만 명의 사용자가 선택한 노트 앱" 소셜 프루프 배지.
    *   **우측 폼 영역**:
        *   **탭 시스템**: '로그인' 탭과 '회원가입' 탭 간의 동적 탭 전환 (Javascript 기반).
        *   **로그인 폼**: 이메일 주소, 비밀번호 입력, '로그인 상태 유지' 체크박스, '비밀번호 찾기' 링크, 로그인 제출 버튼.
        *   **회원가입 폼**: 이메일 주소, 비밀번호 (8자 이상, 영문/숫자 혼합), 비밀번호 확인, '이용약관 및 개인정보 처리방침 동의' 체크박스, 회원가입 제출 버튼.
        *   **소셜 로그인**: Google 및 Kakao 소셜 가입/로그인 연동 버튼.

### 3.3 노트 작성 및 에디터 페이지 (`note.html`)
가장 활발하게 사용되는 핵심 워크스페이스 화면으로, 화면 분할(Split) 레이아웃을 제공합니다.
*   **주요 UI 요소**:
    *   **좌측 글로벌 내비게이션 바**: 로고, 'New Note' 버튼, 메뉴 링크(Home, My Notes-활성화, Settings, Subscription), 사용자 간략 프로필.
    *   **중간 '내 노트' 목록 (30% 너비)**:
        *   검색창 (실시간 타이핑 필터링 대응 필요).
        *   새 노트 퀵 추가 버튼.
        *   노트 리스트 카드: 제목, 수정 시간, 2줄 요약 텍스트, 카테고리/폴더 배지(예: 업무, 기획).
    *   **우측 에디터 캔버스 (70% 너비)**:
        *   상단 바: 현재 노트의 카테고리 폴더 정보, 마지막 수정 시각, 공유 버튼, 컨텍스트 메뉴(더보기), 저장 버튼.
        *   포맷 툴바: 서식 지정용 퀵 버튼 (H1, H2, Bold, Italic, Strike, Bullet List, Numbered List, Checklist, Image, Attachment, Code).
        *   편집 영역: 테두리가 없는 제목(Title) 인풋, 태그 리스트 및 태그 추가 인풋, 본문 입력 영역(Textarea 또는 Rich Text Editor).
    *   **새 노트 생성 모달**: 'New Note' 클릭 시 출력. 제목, 저장 폴더(카테고리) 선택 드롭다운, 초기 내용 입력란으로 구성.

### 3.4 구독 플랜 선택 및 결제 페이지 (`payment.html`)
플랜을 업그레이드하거나 변경할 때 진입하는 단계적 결제 창입니다.
*   **주요 UI 요소**:
    *   **요금제 라디오 카드**: Free, Pro (추천 배지), Enterprise 중 결제하고자 하는 대상을 라디오 버튼 형태로 선택. 선택에 따라 우측 주문 요약이 실시간으로 동기화됨.
    *   **결제 수단**: 신용카드, 카카오페이, 네이버페이, 토스페이 카드 버튼 제공.
    *   **주문 요약 (Sticky)**: 선택한 플랜 이름, 정가 금액, 부가세(VAT 포함), 최종 결제 금액이 나타나며 '결제하기' 버튼이 위치함.

### 3.5 결제 완료 페이지 (`payment-done.html`)
결제 성공 시 축하 메시지와 함께 영수증 및 승인 정보를 보여주는 페이지입니다.
*   **주요 UI 요소**:
    *   **결제 요약 카드**: 성공 체크 배지, 주문번호(ORD-xxxx), 결제금액, 사용된 결제 수단(예: Visa **** 1234), 결제 일자, 다음 결제 예정일(갱신일).
    *   **액션 버튼**: '대시보드로 이동' (기본), '영수증 다운로드' (보조).
    *   **푸터 안내**: 이메일 전송 알림 및 고객지원 문의 링크.

### 3.6 구독 관리 대시보드 페이지 (`dashboard.html`)
현재 구독 중인 계정의 등급, 결제 이력, 사용 현황을 확인하고 변경하는 마이페이지 성격의 공간입니다.
*   **주요 UI 요소**:
    *   **구독 상태 요약 카드**: 현재 사용 중인 플랜(Pro Plan), 상태 배지(Active), 다음 결제 예정일, 결제 금액, '결제 수단 변경' 및 '구독 취소' 액션 버튼.
    *   **사용 현황 게이지 (Bento Grid)**:
        *   메모 생성 개수 (예: 845 / 1,000) 및 프로그레스 바.
        *   스토리지 사용량 (예: 4.2GB / 10GB) 및 프로그레스 바.
        *   AI 요약 횟수 (예: 45 / 100) 및 프로그레스 바.
    *   **최근 활동 내역**:
        *   시간 순 활동 타임라인 리스트 (결제 이력, AI 요약 실행, 동기화 완료, 멤버 초대 등).
        *   상태 태그(예: 결제 완료) 및 매칭 아이콘 포함.

---

## 4. 사용자 비즈니스 흐름 (User Flow)

```mermaid
graph TD
    A[방문: landing.html] -->|구독 유도 / 시작하기| B[인증: auth.html]
    B -->|회원가입 완료 / 기본 Free| C[메모 작성: note.html]
    C -->|구독 업그레이드 클릭| D[플랜 선택 & 결제: payment.html]
    D -->|결제 성공| E[결제 완료: payment-done.html]
    E -->|대시보드 이동| F[구독 관리: dashboard.html]
    F -->|결제 수단 변경 또는 취소| D
    F -->|메모 작성으로 돌아가기| C
```

1.  **신규 진입**: 사용자는 랜딩 페이지(`landing.html`)에서 소개 및 요금제를 조회한 후 회원가입을 유도받습니다.
2.  **가입 및 인증**: 이메일 가입 혹은 소셜 로그인(`auth.html`)을 통해 인증을 수행하며, 가입 직후 기본 'Free' 등급으로 진입합니다.
3.  **메모 작성 및 사용**: 노트 에디터(`note.html`)에서 필기를 진행하다가 용량이나 기능적 제약(메모 100개 초과, AI 요약 제한 등)을 겪게 되거나 직접 업그레이드를 원할 때 결제 페이지로 이동합니다.
4.  **결제 및 승인**: 결제 화면(`payment.html`)에서 플랜 and 수단을 고르고 승인을 완료하면 완료 페이지(`payment-done.html`)를 거쳐 구독 대시보드로 복귀합니다.
5.  **구독 관리**: 사용자는 대시보드(`dashboard.html`)를 통해 자신의 사용 한도를 모니터링하고, 향후 결제 변경 혹은 취소 처리를 수행할 수 있습니다.

---

## 5. 아키텍처 설계를 위한 도메인 데이터 모델링

클린 아키텍처(`architecture.md`) 및 기술 스택 규칙(`tech-stack.md`)을 준수하기 위해 도메인 엔티티(Pure TypeScript Entities)와 Supabase 연동에 필요한 데이터 모델들을 아래와 같이 정의합니다.

### 5.1 핵심 엔티티 (Domain Entities)

#### User (사용자)
```typescript
// src/domain/entities/User.ts
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: Date;
}
```

#### Subscription (구독 정보)
```typescript
// src/domain/entities/Subscription.ts
export type PlanType = 'FREE' | 'PRO' | 'ENTERPRISE';
export type SubscriptionStatus = 'ACTIVE' | 'CANCELED' | 'PAST_DUE' | 'INACTIVE';

export interface Subscription {
  id: string;
  userId: string;
  plan: PlanType;
  status: SubscriptionStatus;
  price: number;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
}
```

#### Note (노트)
```typescript
// src/domain/entities/Note.ts
export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  folderId?: string;
  tags: string[];
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

#### UsageStats (사용 현황)
```typescript
// src/domain/entities/UsageStats.ts
export interface UsageStats {
  notesCount: number;
  notesLimit: number; // Free: 100, Pro: Infinity
  storageBytes: number;
  storageLimitBytes: number; // Free: 5GB, Pro: 50GB
  aiUsageCount: number;
  aiUsageLimit: number; // Pro: 100
}
```

---

## 6. 개발 시 권장 사항 (Next.js & Supabase)

1.  **클린 아키텍처 계층 분리 준수**:
    *   `src/data/repositories` 내부에서만 Supabase Client(`createBrowserClient`, `createServerClient`)를 직접 참조하여 쿼리를 수행해야 합니다.
    *   UI 계층(`presentation`) 및 비즈니스 유즈케이스(`domain/use-cases`)는 데이터베이스 쿼리를 몰라야 하며, 도메인 레포지토리 인터페이스에 의존성 주입을 적용해 데이터를 제어해야 합니다.
2.  **데이터 바인딩 및 가공**:
    *   DTO 매퍼(`src/data/mappers`)를 작성하여 Supabase DB 컬럼명(예: snake_case)을 도메인 엔티티 속성명(camelCase)으로 올바르게 번역해야 합니다.
3.  **UI/Aesthetic 가이드 준수**:
    *   Tailwind CSS 및 폰트 `Noto Sans KR` 설정을 Next.js 글로벌 CSS 및 테마 설정 파일에 내장합니다.
    *   `next/image`를 사용해 사용자 아바타 및 일러스트 자산을 최적화하여 렌더링해야 합니다.
