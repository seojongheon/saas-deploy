import React from "react";

interface SocialLoginButtonProps {
  provider: "google" | "kakao";
  onClick: () => void;
}

export function SocialLoginButton({ provider, onClick }: SocialLoginButtonProps) {
  if (provider === "google") {
    return (
      <button
        className="flex items-center justify-center gap-2 py-2.5 px-4 bg-surface-container-lowest border border-outline-variant rounded-lg hover:bg-surface-container-low hover:border-outline focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all active:scale-[0.98] cursor-pointer w-full"
        onClick={onClick}
        type="button"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          ></path>
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          ></path>
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          ></path>
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          ></path>
        </svg>
        <span className="font-label-md text-label-md text-on-surface-variant font-medium">Google</span>
      </button>
    );
  }

  return (
    <button
      className="flex items-center justify-center gap-2 py-2.5 px-4 bg-[#FEE500] hover:bg-[#FEE500]/90 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FEE500] focus:ring-offset-2 transition-all active:scale-[0.98] cursor-pointer w-full"
      onClick={onClick}
      type="button"
    >
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path
          clipRule="evenodd"
          d="M12 3C6.47715 3 2 6.58172 2 11C2 13.8824 3.79978 16.4187 6.48005 17.8493L5.43343 21.6702C5.35246 21.9658 5.68817 22.1887 5.94056 22.0084L10.6063 18.6668C11.0594 18.7423 11.5246 18.7846 12 18.7846C17.5228 18.7846 22 15.2029 22 10.7846C22 6.36636 17.5228 3 12 3Z"
          fill="#000000"
          fillOpacity="0.9"
          fillRule="evenodd"
        ></path>
      </svg>
      <span className="font-label-md text-label-md text-black/90 font-medium">Kakao</span>
    </button>
  );
}
