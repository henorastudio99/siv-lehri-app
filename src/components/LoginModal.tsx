'use client';

import React, { useState } from 'react';
import { useAuth } from './AuthProvider';
import { PARTNERS } from '@/lib/constants';
import { Shield, Lock, UserCheck, Sparkles } from 'lucide-react';

export function LoginModal() {
  const { currentUser, login } = useAuth();
  const [selectedPartner, setSelectedPartner] = useState<string>('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (currentUser) return null; // already logged in

  const handlePartnerSelect = (name: string) => {
    setSelectedPartner(name);
    setError('');
  };

  const handleLogin = async () => {
    if (!selectedPartner) {
      setError('Please select a partner profile first.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    const result = await login(selectedPartner, password);
    if (!result.success) {
      setError(result.error || 'Login failed.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-rose-100">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg">
            <Shield className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">SIV LEHRI & CO</h2>
          <p className="text-sm font-medium text-rose-600">Women's Clothing Firm • Partner Portal</p>
          <p className="mt-2 text-xs text-gray-500">
            Secure private login. Please select your profile and enter your password.
          </p>
        </div>

        <div className="space-y-3 mb-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
            Select Partner Profile
          </label>
          <div className="grid grid-cols-2 gap-2">
            {PARTNERS.map((p) => {
              const isSelected = selectedPartner === p.name;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePartnerSelect(p.name)}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? 'border-rose-600 bg-rose-55 text-rose-955 ring-2 ring-rose-500 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 bg-white text-gray-800'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="font-bold text-sm">{p.name}</span>
                    {isSelected && <UserCheck className="h-4 w-4 text-rose-600" />}
                  </div>
                  <span className="text-[11px] text-gray-500">
                    {p.role === 'admin' ? '⭐ Admin (Full Access)' : 'Partner (24h Edit)'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
              Security PIN / Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                placeholder="Enter password (any secure PIN)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-4 text-sm focus:border-rose-500 focus:outline-hidden focus:ring-1 focus:ring-rose-500"
              />
            </div>
            <p className="mt-1 text-[11px] text-gray-500">
              💡 Tip: First time? Just enter your chosen password to set it up!
            </p>
          </div>

          {error && <div className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</div>}

          <button
            type="button"
            onClick={handleLogin}
            className="w-full rounded-xl bg-rose-600 py-3.5 text-sm font-bold text-white shadow-md hover:bg-rose-700 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="h-4 w-4" />
            Login / Set Password
          </button>
        </div>

        <div className="mt-6 border-t pt-4 text-center text-xs text-gray-400">
          🔒 Secured with Row Level Security & 24-hour partner edit rules.
        </div>
      </div>
    </div>
  );
}
