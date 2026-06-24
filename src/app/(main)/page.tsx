import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/src/data/api/supabase/server";
import { PricingCard } from "@/src/presentation/components/common/PricingCard";

export default async function LandingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const plans = [
    {
      name: "Free",
      price: "0원",
      period: "/월",
      features: ["기본 메모 기능", "2대의 기기 동기화", "5GB 클라우드 저장소"],
      buttonText: user ? "대시보드로 이동" : "무료로 시작하기",
      isPopular: false,
    },
    {
      name: "Pro",
      price: "9,900원",
      period: "/월",
      features: [
        "무제한 기기 동기화",
        "50GB 클라우드 저장소",
        "AI 자동 정리 기능",
        "오프라인 모드",
      ],
      buttonText: user ? "구독하기 (대시보드)" : "Pro 시작하기",
      isPopular: true,
    },
    {
      name: "Enterprise",
      price: "29,900원",
      period: "/월",
      features: [
        "무제한 클라우드 저장소",
        "팀 협업 및 공유 기능",
        "관리자 대시보드",
        "24/7 전담 지원",
      ],
      buttonText: "영업팀 문의하기",
      isPopular: false,
      buttonHref: "mailto:contact@cloudnote.com",
    },
  ];

  return (
    <main className="flex-grow">
        {/* Hero Section */}
        <section className="py-24 md:py-32 px-margin-mobile md:px-margin-desktop text-center max-w-container-max mx-auto flex flex-col items-center">
          <h1 className="font-headline-xl text-headline-xl md:font-headline-xl md:text-headline-xl font-bold text-on-surface mb-6 max-w-3xl leading-tight">
            당신의 아이디어를 <span className="text-primary">클라우드에</span>
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-10 max-w-2xl mx-auto">
            어디서든 메모하고, AI가 정리해드립니다. 복잡한 생각들을 맑고 정돈된 노트로 변환하세요.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <Link
                className="bg-primary-container text-on-primary-container font-label-md text-label-md px-8 py-4 rounded-lg hover:bg-primary hover:text-on-primary transition-colors shadow-sm inline-flex items-center justify-center"
                href="/dashboard"
              >
                대시보드로 가기
              </Link>
            ) : (
              <Link
                className="bg-primary-container text-on-primary-container font-label-md text-label-md px-8 py-4 rounded-lg hover:bg-primary hover:text-on-primary transition-colors shadow-sm inline-flex items-center justify-center"
                href="/auth"
              >
                무료로 시작하기
              </Link>
            )}
            <a
              className="bg-transparent border border-outline text-on-surface font-label-md text-label-md px-8 py-4 rounded-lg hover:bg-surface-container-low transition-colors inline-flex items-center justify-center"
              href="#pricing"
            >
              자세히 보기
            </a>
          </div>

          {/* Hero Image/Illustration */}
          <div className="mt-16 w-full max-w-4xl mx-auto rounded-2xl overflow-hidden ambient-shadow border border-surface-container-highest relative aspect-[16/9]">
            <Image
              alt="Clean workspace illustration"
              className="object-cover rounded-2xl"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCy-fLtBMoeQpoF2S_udWxIT1X5tTR1VR3zapQSohG1lcY9tD-nkfMNLZQUKg1j96c87X4UBzWBOKIs6qVc4GEphRt-CtHTFTFTWILst6OUZDELrrp-yp_wb6fDlVHvo80-nF0rmFf7AS6d_h3ygM1Lr6G9wR5xFxa_IpWXSx-SplByWVwBA171uT1xfOpMQFdJ6hewlgF9EWPn1podeS2x030A-MS-4czZV2oAm3iH-CWePwP9BP33ft_SDjtsYv74TpyoV5XwVkLt"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
            />
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-20 bg-surface-container-lowest px-margin-mobile md:px-margin-desktop" id="pricing">
          <div className="max-w-container-max mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface mb-4">단순하고 명확한 요금제</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">필요에 맞는 요금제를 선택하세요. 언제든 변경 가능합니다.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch pt-4">
              {plans.map((plan, idx) => (
                <PricingCard
                  key={idx}
                  name={plan.name}
                  price={plan.price}
                  period={plan.period}
                  features={plan.features}
                  isPopular={plan.isPopular}
                  buttonText={plan.buttonText}
                  buttonHref={plan.buttonHref}
                  isLoggedIn={!!user}
                />
              ))}
            </div>
          </div>
        </section>
    </main>
  );
}
