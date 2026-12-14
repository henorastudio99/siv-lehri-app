'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Partner, ActiveScreen } from '@/lib/types';
import { PARTNERS } from '@/lib/constants';

interface AuthContextType {
  currentUser: Partner | null;
  login: (email: string, pinCode?: string) => { success: boolean; error?: string };
  logout: () => void;
  activeScreen: ActiveScreen;
  setActiveScreen: (screen: ActiveScreen) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'siv_lehri_current_user_v1';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<Partner | null>(() => {
    if (typeof window === 'undefined') return PARTNERS[0]; // Default Maulik for SSR
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as Partner;
      }
    } catch {
      // ignore
    }
    // Default to Maulik Gajera for easy out-of-the-box first launch as requested ("easy for people who do not know Excel, do not ask me many questions")
    return PARTNERS[0];
  });

  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('home');

  useEffect(() => {
    if (currentUser && typeof window !== 'undefined') {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
    }
  }, [currentUser]);

  const login = (emailOrName: string) => {
    const found = PARTNERS.find(
      (p) =>
        p.email.toLowerCase() === emailOrName.toLowerCase() ||
        p.name.toLowerCase() === emailOrName.toLowerCase()
    );

    if (found) {
      setCurrentUser(found);
      return { success: true };
    }
    return { success: false, error: 'Partner not found. Only Maulik Gajera, Hetvi, Deepak, and Naina can log in.' };
  };

  const logout = () => {
    setCurrentUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        login,
        logout,
        activeScreen,
        setActiveScreen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
