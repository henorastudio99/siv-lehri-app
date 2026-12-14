'use client';

import React from 'react';
import { useAuth } from './AuthProvider';
import {
  Home,
  Receipt,
  PiggyBank,
  Scissors,
  Factory,
  ShoppingBag,
  Users,
  Layers,
  BarChart3,
  Monitor,
  LogOut,
  Smartphone,
  Menu,
} from 'lucide-react';
import { ActiveScreen } from '@/lib/types';

export function Navigation() {
  const { currentUser, logout, activeScreen, setActiveScreen } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  if (!currentUser) return null;

  const navItems: { id: ActiveScreen; label: string; icon: React.ReactNode; isBigButton?: boolean }[] = [
    { id: 'home', label: 'Home', icon: <Home className="h-5 w-5" /> },
    { id: 'expense', label: 'Add Expense', icon: <Receipt className="h-5 w-5" /> },
    { id: 'money_in', label: 'Add Money In', icon: <PiggyBank className="h-5 w-5" /> },
    { id: 'fabric', label: 'Buy Fabric', icon: <Scissors className="h-5 w-5" /> },
    { id: 'production', label: 'Production', icon: <Factory className="h-5 w-5" /> },
    { id: 'sale', label: 'Sale', icon: <ShoppingBag className="h-5 w-5" /> },
    { id: 'partners', label: 'Partner Account', icon: <Users className="h-5 w-5" /> },
    { id: 'stock', label: 'Stock', icon: <Layers className="h-5 w-5" /> },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="h-5 w-5" /> },
    { id: 'office_pc', label: 'Office PC Dashboard', icon: <Monitor className="h-5 w-5 text-indigo-600" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white shadow-md border-b border-gray-200">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveScreen('home')}
            className="flex items-center gap-2 text-left focus:outline-hidden"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white font-bold shadow-sm">
              SV
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-gray-900 leading-tight">
                SIV LEHRI & CO
              </h1>
              <p className="text-[11px] font-medium text-rose-600">Women's Clothing • Partner App</p>
            </div>
          </button>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveScreen(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Profile & Logout */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-bold text-gray-900">{currentUser.name}</span>
            <span className="text-[10px] text-gray-500">
              {currentUser.role === 'admin' ? '⭐ Admin' : 'Partner'}
            </span>
          </div>

          <button
            onClick={logout}
            title="Logout"
            className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-3 lg:hidden shadow-lg">
          <div className="mb-3 flex items-center justify-between rounded-lg bg-gray-50 p-2 text-xs">
            <span className="font-bold text-gray-800">Logged in as: {currentUser.name}</span>
            <span className="text-rose-600 font-medium">
              {currentUser.role === 'admin' ? 'Admin' : 'Partner'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveScreen(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-xl p-3 text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
