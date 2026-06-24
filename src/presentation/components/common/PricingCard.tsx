import Link from "next/link";

interface PricingCardProps {
  name: string;
  price: string;
  period: string;
  features: string[];
  isPopular?: boolean;
  buttonText: string;
  buttonHref?: string;
  onButtonClick?: () => void;
  isLoggedIn: boolean;
}

export function PricingCard({
  name,
  price,
  period,
  features,
  isPopular = false,
  buttonText,
  buttonHref,
  onButtonClick,
  isLoggedIn,
}: PricingCardProps) {
  // 인기 플랜인 경우와 일반 플랜인 경우의 카드 테두리 스타일 분기
  const cardStyle = isPopular
    ? "bg-surface border-2 border-primary rounded-[24px] p-8 flex flex-col ambient-shadow-hover relative transform md:-translate-y-4"
    : "bg-surface border border-outline-variant rounded-[24px] p-8 flex flex-col ambient-shadow hover:ambient-shadow-hover transition-shadow duration-300";

  const renderButton = () => {
    if (onButtonClick) {
      return (
        <button
          onClick={onButtonClick}
          className="w-full text-center bg-transparent border border-outline text-on-surface font-label-md text-label-md py-3 rounded-lg hover:bg-surface-container-low transition-colors cursor-pointer"
        >
          {buttonText}
        </button>
      );
    }

    const href = buttonHref || (isLoggedIn ? "/dashboard" : "/auth");

    if (isPopular) {
      return (
        <Link
          className="w-full text-center bg-primary-container text-on-primary-container font-label-md text-label-md py-3 rounded-lg hover:bg-primary hover:text-on-primary transition-colors"
          href={href}
        >
          {buttonText}
        </Link>
      );
    }

    return (
      <Link
        className="w-full text-center bg-transparent border border-outline text-on-surface font-label-md text-label-md py-3 rounded-lg hover:bg-surface-container-low transition-colors"
        href={href}
      >
        {buttonText}
      </Link>
    );
  };

  return (
    <div className={cardStyle}>
      {isPopular && (
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-primary text-on-primary font-label-sm text-label-sm px-4 py-1 rounded-full">
          인기
        </div>
      )}
      <h3 className="font-headline-md text-headline-md font-bold text-on-surface mb-2">{name}</h3>
      <div className="mb-6">
        <span className="font-headline-xl text-headline-xl font-bold text-on-surface">{price}</span>
        <span className="font-label-sm text-label-sm text-on-surface-variant">{period}</span>
      </div>
      <ul className="flex-grow space-y-4 mb-8">
        {features.map((feature, idx) => (
          <li key={idx} className="flex items-center gap-3 font-body-md text-body-md text-on-surface-variant">
            <span className="material-symbols-outlined text-primary text-xl">check_circle</span>
            {feature}
          </li>
        ))}
      </ul>
      {renderButton()}
      <Link
        className="w-full text-center mt-2 bg-secondary-container text-on-secondary-container font-label-md text-label-md py-3 rounded-lg hover:bg-secondary hover:text-on-secondary transition-colors inline-block font-bold"
        href="/payment"
      >
        구독/결제 페이지로 이동
      </Link>
    </div>
  );
}
