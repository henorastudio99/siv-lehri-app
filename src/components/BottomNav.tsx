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
} from 'lucide-react';

export function BottomNav() {
  const { activeScreen, setActiveScreen } = useAuth();

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'expenses', label: 'Expense', icon: Receipt },
    { id: 'money-in', label: 'Money In', icon: PiggyBank },
    { id: 'fabric', label: 'Fabric', icon: Scissors },
    { id: 'production', label: 'Production', icon: Factory },
    { id: 'sale', label: 'Sale', icon: ShoppingBag },
    { id: 'partners', label: 'Partners', icon: Users },
    { id: 'stock', label: 'Stock', icon: Layers },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'office-pc', label: 'Office PC', icon: Monitor },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-lg md:hidden">
      <div className="flex items-center justify-around overflow-x-auto py-2 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveScreen(item.id as any)}
              className={`flex flex-col items-center justify-center min-w-[56px] py-1 px-1 rounded-xl transition-all ${
                isActive
                  ? 'text-rose-600 bg-rose-50 font-extrabold'
                  : 'text-gray-500 hover:text-gray-900 font-medium'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'text-rose-600' : 'text-gray-500'}`} />
              <span className="text-[10px] mt-1 tracking-tight truncate max-w-[56px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
