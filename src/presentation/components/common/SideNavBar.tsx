"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/src/presentation/hooks/useAuth';

interface SideNavBarProps {
  onNewNoteClick?: () => void;
  userPlan?: string;
}

export function SideNavBar({ onNewNoteClick, userPlan = 'FREE' }: SideNavBarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const handleLinkClick = (e: React.MouseEvent, label: string) => {
    if (label === 'Settings' || label === 'Subscription') {
      e.preventDefault();
      alert(`${label} 기능은 준비 중입니다.`);
    }
  };

  const navItems = [
    { label: 'Home', icon: 'home', href: '/dashboard', active: pathname === '/dashboard' },
    { label: 'My Notes', icon: 'description', href: '/note', active: pathname.startsWith('/note') },
    { label: 'Settings', icon: 'settings', href: '#', active: false },
    { label: 'Subscription', icon: 'card_membership', href: '#', active: false, fillIcon: true },
  ];

  return (
    <nav className="hidden md:flex flex-col p-4 gap-2 h-screen w-72 bg-surface-container-low border-r border-outline-variant flex-shrink-0 z-40 relative">
      <Link href="/" className="flex items-center gap-3 mb-8 px-4 pt-4 hover:opacity-85 transition-opacity">
        <div className="w-10 h-10 bg-primary-container text-on-primary-container rounded-lg flex items-center justify-center font-bold text-xl">
          C
        </div>
        <div>
          <h1 className="font-headline-md text-headline-md font-bold text-primary">CloudNote</h1>
          <p className="font-label-sm text-label-sm text-on-surface-variant">Personal Workspace</p>
        </div>
      </Link>

      <button
        onClick={onNewNoteClick}
        className="mb-6 mx-2 bg-primary-container text-on-primary-container font-label-md text-label-md rounded-lg py-3 px-4 flex items-center justify-center gap-2 hover:bg-[#1d4ed8] hover:text-on-primary transition-all active:scale-[0.98] shadow-level-1 cursor-pointer"
      >
        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
          add
        </span>
        New Note
      </button>

      <div className="flex flex-col gap-1 flex-1">
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            onClick={(e) => handleLinkClick(e, item.label)}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-label-md text-label-md transition-all active:translate-x-1 ${
              item.active
                ? 'bg-primary-container text-on-primary-container font-bold'
                : 'text-on-secondary-container hover:bg-secondary-container'
            }`}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: item.fillIcon || item.active ? "'FILL' 1" : "'FILL' 0" }}
            >
              {item.icon}
            </span>
            {item.label}
          </Link>
        ))}
      </div>

      {user && (
        <div className="mt-auto px-2 py-4 border-t border-outline-variant flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-secondary-container overflow-hidden relative shrink-0">
              <Image
                alt="User Profile"
                className="object-cover"
                src={user.avatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuBHElgzTAp1lrzmjrssmnmTcskH9hbt4bltuR8XOSh61yYHF5vVLR41BdBQUmtYdN7ByzJ-XQ-puMYw9sFmX6WzJv4kXCDn4Px4tDdFyxBDorvj8kHiUSsIXWzzAcHCi1ygXs2036DotFNBsu6WsmlSbUCRHr-BHHh_Hm6lNl-VUkCHoacEVNnn8daVotrF-VHwjfLv4tnL8mGlKlnuQct69GsHFembPieW7fKxH4DWKmOBYH3qHR8LBL8xNiVQf-bKS772aopv-jTD'}
                fill
                sizes="40px"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-label-md text-label-md font-bold text-on-surface truncate">
                {user.name || user.email.split('@')[0]}
              </p>
              <p className="font-label-sm text-label-sm text-on-surface-variant truncate">
                {userPlan} Plan
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full py-2 bg-surface-variant text-on-surface-variant hover:bg-error-container hover:text-on-error-container font-label-sm text-label-sm rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            로그아웃
          </button>
        </div>
      )}
    </nav>
  );
}
