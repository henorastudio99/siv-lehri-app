'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Partner, ActiveScreen } from '@/lib/types';
import { PARTNERS } from '@/lib/constants';

interface AuthContextType {
  currentUser: Partner | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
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

  const login = async (emailOrName: string, password: string) => {
    // 1. First, check if partner exists
    const found = PARTNERS.find(
      (p) =>
        p.email.toLowerCase() === emailOrName.toLowerCase() ||
        p.name.toLowerCase() === emailOrName.toLowerCase()
    );

    if (!found) {
      return { success: false, error: 'Partner not found.' };
    }

    // 2. Check for personal password in LocalStorage
    const PASS_KEY = `siv_lehri_pass_${found.id}`;
    const storedPass = localStorage.getItem(PASS_KEY);

    if (!storedPass) {
      // First time setting password
      localStorage.setItem(PASS_KEY, password);
      setCurrentUser(found);
      return { success: true };
    }

    // 3. Verify existing password
    if (storedPass === password) {
      setCurrentUser(found);
      return { success: true };
    }

    return { success: false, error: 'Incorrect password.' };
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
