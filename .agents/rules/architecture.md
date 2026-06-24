---
trigger: always_on
---

쇼핑몰 대시보드 프로젝트 클린 아키텍처 가이드
본 문서는 Next.js (App Router) 및 TypeScript 기반의 쇼핑몰 대시보드 프로젝트에서 계층 기반 클린 아키텍처를 도입하기 위한 아키텍처 가이드와 구체적인 폴더 구조 및 코드 예시를 정의합니다.

1. 클린 아키텍처 설계 원칙
본 프로젝트의 클린 아키텍처 목표는 핵심 비즈니스 로직을 프레임워크(Next.js) 및 외부 환경(API, DB, UI 라이브러리)과 분리하여 코드의 유지보수성, 테스트 용이성, 그리고 유연성을 확보하는 것입니다.

핵심 의존성 규칙 (The Dependency Rule)
의존성의 방향은 항상 안쪽(Domain 계층)을 향해야 합니다.
바깥쪽 계층은 안쪽 계층을 알 수 있지만, 안쪽 계층은 바깥쪽 계층을 절대 참조(Import)해서는 안 됩니다.
도메인 계층(src/domain)은 순수 TypeScript로만 이루어지며, React, Next.js, 외부 HTTP 라이브러리(Axios 등)에 대해 일절 종속성을 갖지 않습니다.
2. 폴더 구조 (Directory Structure)
프로젝트 루트의 src 폴더 하위에 계층별로 폴더 구조를 생성하여 비즈니스 로직을 격리합니다.


src/
├── domain/               # [도메인 계층] 핵심 비즈니스 로직 (순수 TypeScript)
│   ├── entities/         # 핵심 데이터 모델 (예: Product, SalesSummary)
│   ├── use-cases/        # 비즈니스 시나리오/유즈케이스 구현체
│   └── repositories/     # 데이터 접근 인터페이스 (구현체 없음, 추상화만 존재)
│
├── data/                 # [데이터 계층] 데이터 획득 및 인프라 구현 (외부 라이브러리 사용 가능)
│   ├── api/              # API Client (Fetch Wrapper, Axios 인스턴스 등)
│   ├── dto/              # API 응답/요청 데이터 구조 (Data Transfer Object)
│   ├── mappers/          # DTO <-> Entity 상호 변환기
│   └── repositories/     # domain/repositories 인터페이스의 실제 구현체
│
├── presentation/         # [UI 계층] 사용자 인터페이스 및 상태 관리
│   ├── components/       # 공통 UI 컴포넌트 (React, TailwindCSS)
│   ├── hooks/            # UI 이벤트 처리 및 상태 전환용 Custom Hooks
│   └── stores/           # 전역 상태 관리 (Zustand 등)
│
└── app/                  # [Next.js App Router] 라우팅 및 렌더링 진입점
    ├── layout.tsx
    ├── page.tsx
    └── dashboard/
        └── page.tsx      # presentation 컴포넌트들을 모아 페이지를 구성
3. 계층별 역할 및 상세 설명
1) Domain Layer (도메인 계층)
가장 안쪽 계층으로 비즈니스의 본질적인 규칙을 담고 있습니다. 프레임워크나 외부 데이터베이스의 변경에 영향을 받지 않습니다.

Entities: 비즈니스 개념을 코드로 표현한 것입니다. (예: Product, Order, SalesSummary 등) 단순 데이터 구조 정의 외에도 엔티티 스스로 비즈니스 유효성을 검사하는 비즈니스 메서드를 가질 수 있습니다.
Use Cases: 사용자가 시스템에서 하려는 구체적인 행위(시나리오)를 정의합니다. (예: GetDashboardSummary, CreateProduct)
한 번에 하나의 비즈니스 흐름을 다룹니다.
필요한 데이터를 가져오기 위해 직접 DB나 API를 호출하지 않고, Repository Interface를 호출하여 제어합니다. (의존성 역전 원칙 적용)
Repositories (Interfaces): 데이터 계층에서 구현해야 할 데이터 입출력 메서드를 정의한 인터페이스 명세입니다.
2) Data Layer (데이터 계층)
네트워크 통신, 로컬 스토리지 데이터 접근 등 외부 데이터 원천(Data Sources)을 다룹니다.

DTO (Data Transfer Object): 서버 백엔드 API 등의 응답 규격을 가감 없이 그대로 선언한 타입 정의입니다.
Mappers: DTO 형식을 도메인에 적합한 Entity 형식으로 매핑해 줍니다.
백엔드의 데이터 포맷이 변경되어도 Mapper만 수정하면 되므로 domain이나 presentation 영역을 안전하게 보호합니다.
Repository Implementations: Domain 계층에 선언된 Repository Interface의 실제 구현체입니다. HTTP 클라이언트 등을 이용해 원격 서버의 데이터를 획득하고, Mapper를 사용해 Entity로 변환한 후 반환합니다.
3) Presentation Layer (UI 계층)
사용자가 화면을 통해 데이터를 보고 상호작용하는 영역입니다.

Components: React와 CSS(TailwindCSS)를 이용하여 만들어진 재사용 가능한 UI 뷰 컴포넌트들입니다.
Hooks: 컴포넌트 내 복잡한 UI 상태 관리나 이벤트 핸들링 로직을 추상화하고, Domain Use Case와 UI를 이어주는 Controller 역할을 수행합니다.
Stores: 클라이언트 단에서 필요로 하는 글로벌 상태(Zustand 등)를 저장하고 관리합니다.
4. 구체적인 코드 예시 흐름 (매출 통계 시나리오)
대시보드 페이지에서 "주간 매출 통계"를 조회하는 간단한 비즈니스 로직을 각 아키텍처 계층별 코드로 표현한 예시입니다.

1) [Domain] Entity 정의
typescript

// src/domain/entities/SalesSummary.ts
export interface SalesSummary {
  totalSales: number;
  salesCount: number;
  formattedTotalSales: string; // 도메인 수준의 데이터 가공 비즈니스 로직
}
2) [Domain] Repository Interface 정의
typescript

// src/domain/repositories/DashboardRepository.ts
import { SalesSummary } from '../entities/SalesSummary';
export interface DashboardRepository {
  getWeeklySales(): Promise<SalesSummary>;
}
3) [Domain] Use Case 정의
typescript

// src/domain/use-cases/GetWeeklySales.ts
import { DashboardRepository } from '../repositories/DashboardRepository';
import { SalesSummary } from '../entities/SalesSummary';
export class GetWeeklySales {
  constructor(private dashboardRepository: DashboardRepository) {}
  async execute(): Promise<SalesSummary> {
    // 필요한 경우 유즈케이스 내에서 부가적인 도메인 필터링 로직을 수행할 수 있습니다.
    return await this.dashboardRepository.getWeeklySales();
  }
}
4) [Data] DTO 정의
typescript

// src/data/dto/DashboardResponseDto.ts
export interface DashboardResponseDto {
  weekly_total_amount: number;
  transaction_count: number;
}
5) [Data] Mapper 정의
typescript

// src/data/mappers/DashboardMapper.ts
import { DashboardResponseDto } from '../dto/DashboardResponseDto';
import { SalesSummary } from '@/src/domain/entities/SalesSummary';
export class DashboardMapper {
  static toEntity(dto: DashboardResponseDto): SalesSummary {
    return {
      totalSales: dto.weekly_total_amount,
      salesCount: dto.transaction_count,
      formattedTotalSales: `${dto.weekly_total_amount.toLocaleString()}원`, // 데이터 가공 포맷팅
    };
  }
}
6) [Data] Repository Implementation 구현
typescript

// src/data/repositories/DashboardRepositoryImpl.ts
import { DashboardRepository } from '@/src/domain/repositories/DashboardRepository';
import { SalesSummary } from '@/src/domain/entities/SalesSummary';
import { DashboardResponseDto } from '../dto/DashboardResponseDto';
import { DashboardMapper } from '../mappers/DashboardMapper';
export class DashboardRepositoryImpl implements DashboardRepository {
  async getWeeklySales(): Promise<SalesSummary> {
    // 실제 외부 API 호출 (예: Next.js fetch API 사용)
    const response = await fetch('https://api.example.com/dashboard/weekly', {
      next: { revalidate: 3600 } // Next.js 캐싱 옵션 적용 가능
    });
    if (!response.ok) {
      throw new Error('대시보드 데이터를 가져오는 데 실패했습니다.');
    }
    const data: DashboardResponseDto = await response.json();
    return DashboardMapper.toEntity(data);
  }
}
7) [Presentation & App Router] 사용 예시
Next.js 서버 컴포넌트(Server Component)에서 사용 시
서버 단에서 사전에 렌더링할 때 직접 데이터 레포지토리를 인스턴스화하고 Use Case를 의존성 주입하여 데이터를 조회합니다.

typescript

// app/dashboard/page.tsx (Server Component)
import { DashboardRepositoryImpl } from '@/src/data/repositories/DashboardRepositoryImpl';
import { GetWeeklySales } from '@/src/domain/use-cases/GetWeeklySales';
export default async function DashboardPage() {
  // 1. 의존성 주입 (Dependency Injection)
  const dashboardRepository = new DashboardRepositoryImpl();
  const getWeeklySalesUseCase = new GetWeeklySales(dashboardRepository);
  // 2. 비즈니스 로직 실행
  const salesSummary = await getWeeklySalesUseCase.execute();
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">대시보드</h1>
      <div className="bg-white p-4 shadow rounded">
        <p className="text-gray-500">주간 매출 총합</p>
        <p className="text-3xl font-semibold">{salesSummary.formattedTotalSales}</p>
        <p className="text-sm text-gray-400">총 거래 수: {salesSummary.salesCount}건</p>
      </div>
    </div>
  );
}
클라이언트 컴포넌트(Client Component)에서 Custom Hook 형태로 사용 시
인터랙션이나 상태 업데이트가 필요한 클라이언트 영역에서는 Custom Hook 내부에서 Use Case를 인스턴스화하여 호출할 수 있습니다.

typescript

// src/presentation/hooks/useWeeklySales.ts (Client Hook)
import { useState, useEffect } from 'react';
import { DashboardRepositoryImpl } from '@/src/data/repositories/DashboardRepositoryImpl';
import { GetWeeklySales } from '@/src/domain/use-cases/GetWeeklySales';
import { SalesSummary } from '@/src/domain/entities/SalesSummary';
export function useWeeklySales() {
  const [sales, setSales] = useState<SalesSummary | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchSales = async () => {
      try {
        const repository = new DashboardRepositoryImpl();
        const useCase = new GetWeeklySales(repository);
        const result = await useCase.execute();
        setSales(result);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchSales();
  }, []);
  return { sales, loading };
}
5. 코딩 시 절대 경로 설정
가독성을 향상시키고 모듈 간의 상대 경로 복잡도를 해소하기 위해 tsconfig.json 파일에 지정된 @/ 별칭(Alias)을 사용하여 모듈을 Import 합니다.

올바른 Import 형식: import { SalesSummary } from '@/src/domain/entities/SalesSummary';
지양해야 할 Import 형식 (상대 경로): import { SalesSummary } from '../../../../domain/entities/SalesSummary';