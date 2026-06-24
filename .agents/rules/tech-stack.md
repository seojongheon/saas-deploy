---
trigger: always_on
---

기술 스택 개발 규칙 (Tech Stack Rules)
본 프로젝트는 Next.js App Router와 수파베이스(Supabase)를 핵심 기술 스택으로 사용합니다. 보안, 타입 안전성, 계층 분리 및 성능 최적화를 보장하기 위해 다음 기술 스택 규칙을 반드시 준수합니다.

1. 수파베이스 클라이언트 생성 및 환경 격리
서버와 클라이언트 클라이언트 구분:

Next.js의 렌더링 환경에 맞춰 브라우저 환경과 서버 환경의 Supabase 클라이언트를 엄격히 격리하여 생성합니다.
브라우저(Client Components) 환경에서는 createBrowserClient를 사용하여 싱글톤으로 동작하도록 관리합니다.
서버(Server Components, Server Actions, Route Handlers) 환경에서는 요청마다 새로운 인스턴스를 생성하는 createServerClient를 사용하고, 쿠키(Cookies)를 통해 세션이 정상적으로 동기화되도록 설정합니다.
보안 및 환경 변수 규칙:

NEXT_PUBLIC_SUPABASE_URL 및 NEXT_PUBLIC_SUPABASE_ANON_KEY는 브라우저 노출이 가능하므로 공개 환경 변수로 관리합니다.
SUPABASE_SERVICE_ROLE_KEY는 데이터베이스의 모든 보안 제약을 우회하는 강력한 키이므로, 절대 NEXT_PUBLIC_ 접두사를 붙이지 않고 서버 환경(Server Actions, Route Handlers 등)에서만 은밀하게 사용합니다.
2. 데이터베이스 보안 및 Row Level Security (RLS)
RLS 활성화 필수:

수파베이스 데이터베이스의 모든 테이블은 생성 즉시 Row Level Security(RLS)를 활성화(Enable)해야 합니다.
적절한 Policy(보안 정책) 설정 없이 테이블 데이터에 공개 접근하는 행위를 엄격히 금지합니다.
인증 기반 데이터 접근:

사용자별 데이터 조회 및 수정은 Supabase Auth 세션(auth.uid())을 기반으로 필터링되도록 RLS Policy를 구성합니다.
3. 타입 안전성 (Type Safety) 보장
스키마 타입 자동 생성:

데이터베이스 테이블 구조가 변경될 때마다 Supabase CLI를 활용하여 TypeScript 타입을 자동으로 생성합니다.
스키마 타입 정의 파일은 프로젝트의 타입 시스템 내에 위치시켜야 합니다.
DTO 매핑:

Data Layer에서 API 응답 및 데이터베이스 쿼리 결과의 타입을 정의할 때, 수파베이스가 제공하는 자동 생성 데이터베이스 타입을 DTO의 원천으로 활용합니다.
4. 클린 아키텍처 계층 내 수파베이스 격리
데이터 계층(Data Layer) 내부로 제한:
Supabase SDK(클라이언트 인스턴스, db 쿼리 체이닝 등)는 오직 src/data/repositories 구현체 내부에서만 호출되어야 합니다.
src/domain 및 src/presentation 계층의 컴포넌트, 훅, 유즈케이스가 Supabase 클라이언트를 직접 참조하거나 쿼리를 수행하는 행위를 엄격히 금지합니다.
쿼리 결과 데이터는 반드시 Mapper를 거쳐 순수한 도메인 엔티티(Entity)로 변환된 후 외부 계층으로 반환되어야 합니다.
5. 마이그레이션 (Migrations)
- supabase/migrations 폴더에 위치
- 마이그레이션을 수정하거나 삭제하거나 새로 생성할 때는 항상 사용자의 허가 받기.