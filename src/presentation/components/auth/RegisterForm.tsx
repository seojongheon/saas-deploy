"use client";

import React, { useState } from 'react';

interface RegisterFormProps {
  onRegister: (email: string, password: string, name?: string) => Promise<any>;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

export function RegisterForm({ onRegister, isLoading, error, clearError }: RegisterFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agree, setAgree] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (password !== confirmPassword) {
      setLocalError('비밀번호가 일치하지 않습니다.');
      return;
    }

    if (!agree) {
      setLocalError('서비스 이용약관 및 개인정보 처리방침에 동의해야 합니다.');
      return;
    }

    if (isLoading) return;

    try {
      await onRegister(email, password, email.split('@')[0]);
    } catch (err) {
      // useAuth 내부에서 에러가 설정되므로 추가 처리 생략
    }
  };

  const activeError = localError || error;

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      {activeError && (
        <div className="p-3 bg-error-container text-on-error-container rounded-lg text-label-md flex items-center gap-2 border border-error/20 animate-fade-in">
          <span className="material-symbols-outlined text-error text-lg">error</span>
          <span>{activeError}</span>
        </div>
      )}

      {/* Email Input */}
      <div className="space-y-1.5">
        <label className="block font-label-sm text-label-sm text-on-surface-variant" htmlFor="reg-email">
          이메일 주소
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-outline pointer-events-none">
            <span className="material-symbols-outlined text-lg">mail</span>
          </span>
          <input
            className="w-full pl-10 pr-4 py-2.5 bg-surface-bright border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-body-md text-body-md text-on-surface placeholder:text-outline transition-all duration-200"
            id="reg-email"
            placeholder="name@example.com"
            required
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setLocalError(null);
              if (error) clearError();
            }}
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Password Input */}
      <div className="space-y-1.5">
        <label className="block font-label-sm text-label-sm text-on-surface-variant" htmlFor="reg-password">
          비밀번호
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-outline pointer-events-none">
            <span className="material-symbols-outlined text-lg">lock</span>
          </span>
          <input
            className="w-full pl-10 pr-4 py-2.5 bg-surface-bright border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-body-md text-body-md text-on-surface placeholder:text-outline transition-all duration-200"
            id="reg-password"
            minLength={8}
            placeholder="8자 이상, 영문/숫자 조합"
            required
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setLocalError(null);
              if (error) clearError();
            }}
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Confirm Password Input */}
      <div className="space-y-1.5">
        <label className="block font-label-sm text-label-sm text-on-surface-variant" htmlFor="reg-password-confirm">
          비밀번호 확인
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-outline pointer-events-none">
            <span className="material-symbols-outlined text-lg">lock_reset</span>
          </span>
          <input
            className="w-full pl-10 pr-4 py-2.5 bg-surface-bright border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-body-md text-body-md text-on-surface placeholder:text-outline transition-all duration-200"
            id="reg-password-confirm"
            placeholder="비밀번호를 다시 입력해주세요"
            required
            type="password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setLocalError(null);
              if (error) clearError();
            }}
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Terms Agreement */}
      <div className="pt-2 pb-1">
        <label className="flex items-start gap-2 cursor-pointer group">
          <input
            className="w-4 h-4 mt-0.5 rounded border-outline-variant text-primary focus:ring-primary focus:ring-offset-surface-container-lowest bg-surface-bright transition-colors cursor-pointer"
            required
            type="checkbox"
            checked={agree}
            onChange={(e) => {
              setAgree(e.target.checked);
              setLocalError(null);
            }}
            disabled={isLoading}
          />
          <span className="font-label-sm text-label-sm text-on-surface-variant group-hover:text-on-surface transition-colors leading-tight">
            CloudNote의{' '}
            <a className="text-primary hover:underline" href="#">
              서비스 이용약관
            </a>{' '}
            및{' '}
            <a className="text-primary hover:underline" href="#">
              개인정보 처리방침
            </a>
            에 동의합니다.
          </span>
        </label>
      </div>

      {/* Submit Button */}
      <button
        className="w-full py-3 mt-4 bg-primary-container text-on-primary-container font-label-md text-label-md font-bold rounded-lg hover:bg-primary hover:text-on-primary active:scale-[0.98] transition-all duration-200 shadow-[0_4px_12px_rgba(15,23,42,0.04)] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        type="submit"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-5 w-5 text-on-primary" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>가입 중...</span>
          </>
        ) : (
          '가입하기'
        )}
      </button>
    </form>
  );
}
