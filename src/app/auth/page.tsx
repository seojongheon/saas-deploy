"use client";

import React, { useState } from 'react';
import { useAuth } from '@/src/presentation/hooks/useAuth';
import { LoginForm } from '@/src/presentation/components/auth/LoginForm';
import { RegisterForm } from '@/src/presentation/components/auth/RegisterForm';
import { createClient } from '@/src/data/api/supabase/client';
import { SocialLoginButton } from '@/src/presentation/components/auth/SocialLoginButton';

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const { login, signUp, loading, error, clearError } = useAuth();

  const handleTabChange = (tab: 'login' | 'register') => {
    setActiveTab(tab);
    clearError();
  };

  const handleSocialLogin = async (provider: 'google' | 'kakao') => {
    const supabase = createClient();
    const { error: oAuthError } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (oAuthError) {
      console.error(`${provider} OAuth error:`, oAuthError);
    }
  };

  return (
    <div className="flex min-h-screen w-full">
      {/* Left Side: Brand Area (Hidden on Mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-primary flex-col justify-between p-margin-desktop overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <div
            className="w-full h-full bg-cover bg-center opacity-80 mix-blend-overlay"
            style={{
              backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuC-lvLhB1fF1xjup2wx5J1LD3u0rgFzybJis4bQqMd5knOPSSP_KwbZ3AMNS1T9yFVUTbnI-rMayj4CU6Agk5X_W95pU4Per4myySoC0Az3_g2L3ebAkqN_CiGhrPqpdyGMjRLB-EEzUdh59b4WuJJgov_rWHmv9n5uM7OE5ICK2bVi19GihK0bH8vfoVE9jSUyEKmxrAZlEz18RJc1D-a6Bst7o5bpuiHUeXrr-2c3mkLFD5xIrCrEbJEPY_hUVeOfUt3I9YVtIUGu')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-on-primary-fixed-variant/90" />
        </div>

        {/* Brand Content (Z-10 to sit above background) */}
        <div className="relative z-10 flex flex-col h-full justify-between">
          {/* Logo Area */}
          <div className="flex items-center gap-2 text-on-primary">
            <span className="material-symbols-outlined icon-fill text-3xl">description</span>
            <span className="font-headline-md text-headline-md font-bold tracking-tight">CloudNote</span>
          </div>

          {/* Center Copy */}
          <div className="max-w-md space-y-6">
            <h1 className="font-headline-xl text-headline-xl text-on-primary leading-tight">
              생각을 정리하는
              <br />
              새로운 방법
            </h1>
            <p className="font-body-lg text-body-lg text-primary-fixed opacity-90 leading-relaxed">
              복잡한 일상과 업무 속에서 잃어버리기 쉬운 아이디어들을 가장 안전하고 효율적으로 보관하세요. 언제 어디서나 당신의 기록에 집중할 수 있는 완벽한 환경을 제공합니다.
            </p>
          </div>

          {/* Footer Social Proof */}
          <div className="flex items-center gap-4 text-on-primary/80 bg-on-primary-fixed-variant/20 p-4 rounded-xl backdrop-blur-sm w-fit border border-on-primary/10">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center border-2 border-on-primary-fixed-variant text-primary font-label-sm text-label-sm font-bold">
                U1
              </div>
              <div className="w-8 h-8 rounded-full bg-tertiary-fixed flex items-center justify-center border-2 border-on-primary-fixed-variant text-tertiary font-label-sm text-label-sm font-bold">
                U2
              </div>
              <div className="w-8 h-8 rounded-full bg-surface flex items-center justify-center border-2 border-on-primary-fixed-variant text-on-surface font-label-sm text-label-sm font-bold">
                +
              </div>
            </div>
            <span className="font-label-md text-label-md">10만 명의 사용자가 선택한 노트 앱</span>
          </div>
        </div>
      </div>

      {/* Right Side: Auth Form Area */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-margin-mobile md:p-margin-desktop bg-surface-container-lowest">
        {/* Mobile Logo (Visible only on small screens) */}
        <div className="lg:hidden flex items-center gap-2 text-primary mb-12">
          <span className="material-symbols-outlined icon-fill text-3xl">description</span>
          <span className="font-headline-md text-headline-md font-bold tracking-tight">CloudNote</span>
        </div>

        {/* Form Container */}
        <div className="w-full max-w-[420px]">
          {/* Welcome Text */}
          <div className="mb-8 text-center lg:text-left">
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-2 font-bold">
              환영합니다
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              CloudNote와 함께 체계적인 하루를 시작하세요.
            </p>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-outline-variant mb-8" role="tablist">
            <button
              aria-selected={activeTab === 'login'}
              className={`flex-1 py-3 text-center font-label-md text-label-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-t-sm cursor-pointer ${
                activeTab === 'login'
                  ? 'text-primary font-bold border-b-2 border-primary'
                  : 'text-on-surface-variant hover:text-primary hover:bg-surface'
              }`}
              onClick={() => handleTabChange('login')}
              role="tab"
              type="button"
            >
              로그인
            </button>
            <button
              aria-selected={activeTab === 'register'}
              className={`flex-1 py-3 text-center font-label-md text-label-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-t-sm cursor-pointer ${
                activeTab === 'register'
                  ? 'text-primary font-bold border-b-2 border-primary'
                  : 'text-on-surface-variant hover:text-primary hover:bg-surface'
              }`}
              onClick={() => handleTabChange('register')}
              role="tab"
              type="button"
            >
              회원가입
            </button>
          </div>

          {/* Tab Panels */}
          <div className="animate-fade-in">
            {activeTab === 'login' ? (
              <LoginForm
                onLogin={login}
                isLoading={loading}
                error={error}
                clearError={clearError}
              />
            ) : (
              <RegisterForm
                onRegister={signUp}
                isLoading={loading}
                error={error}
                clearError={clearError}
              />
            )}
          </div>

          {/* Social Login Section */}
          <div className="mt-8">
            <div className="relative flex items-center py-4">
              <div className="flex-grow border-t border-outline-variant"></div>
              <span className="flex-shrink-0 px-4 font-label-sm text-label-sm text-outline">
                또는 다음으로 계속하기
              </span>
              <div className="flex-grow border-t border-outline-variant"></div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
              <SocialLoginButton provider="google" onClick={() => handleSocialLogin('google')} />
              <SocialLoginButton provider="kakao" onClick={() => handleSocialLogin('kakao')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
