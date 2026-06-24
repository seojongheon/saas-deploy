import Link from "next/link";
import type { User } from "@supabase/supabase-js";

interface TopNavBarProps {
  user: User | null;
}

export function TopNavBar({ user }: TopNavBarProps) {
  return (
    <header className="bg-surface-container-lowest shadow-sm docked full-width top-0 sticky z-50">
      <div className="flex justify-between items-center px-margin-desktop h-16 w-full max-w-container-max mx-auto md:px-margin-desktop px-margin-mobile">
        <div className="flex items-center">
          <Link className="font-headline-md text-headline-md font-bold text-primary" href="/">
            CloudNote
          </Link>
        </div>
        <nav className="hidden md:flex gap-8">
          <Link className="text-secondary hover:text-primary-container transition-colors font-body-md text-body-md" href="/#features">
            기능
          </Link>
          <Link className="text-secondary hover:text-primary-container transition-colors font-body-md text-body-md" href="/#pricing">
            요금제
          </Link>
          <Link className="text-secondary hover:text-primary-container transition-colors font-body-md text-body-md" href="/#intro">
            소개
          </Link>
        </nav>
        <div>
          {user ? (
            <Link
              className="bg-primary-container text-on-primary-container font-label-md text-label-md px-4 py-2 rounded-lg hover:bg-primary hover:text-on-primary transition-colors"
              href="/dashboard"
            >
              대시보드
            </Link>
          ) : (
            <Link
              className="bg-primary-container text-on-primary-container font-label-md text-label-md px-4 py-2 rounded-lg hover:bg-primary hover:text-on-primary transition-colors"
              href="/auth"
            >
              로그인
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
