'use client';

import React, { useState } from 'react';
import { useAuth } from './AuthProvider';
import { DataService } from '@/lib/data-service';
import { PARTNERS, MONEY_IN_TYPES, MONEY_IN_MODES, getTodayDateString } from '@/lib/constants';
import { MoneyInType, MoneyInMode, PartnerName } from '@/lib/types';
import { PiggyBank, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

export function AddMoneyInScreen() {
  const { currentUser, setActiveScreen } = useAuth();
  const [date, setDate] = useState(getTodayDateString());
  const [type, setType] = useState<MoneyInType>('Partner Capital');
  const [partner, setPartner] = useState<PartnerName>(currentUser?.name || 'Maulik Gajera');
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<MoneyInMode>('Bank');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg('Please enter a valid amount in ₹');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      await DataService.addMoneyIn(
        {
          date,
          type,
          partner: type === 'Partner Capital' ? partner : undefined,
          amount: numAmount,
          mode,
          note,
        },
        currentUser
      );

      setSuccessMsg('Money recorded successfully!');
      setTimeout(() => {
        setActiveScreen('home');
      }, 1200);
    } catch (err: unknown) {
      const errorObject = err as Error;
      setErrorMsg(errorObject?.message || 'Failed to save money in entry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => setActiveScreen('home')}
          className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </button>
        <h2 className="text-lg font-black text-gray-950 flex items-center gap-2">
          <PiggyBank className="h-5 w-5 text-emerald-600" />
          Add Money In
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-5">
        {successMsg && (
          <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-4 text-emerald-800 text-sm font-bold border border-emerald-200">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 rounded-2xl bg-red-50 p-4 text-red-800 text-sm font-bold border border-red-200">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
            Type of Money In
          </label>
          <div className="grid grid-cols-2 gap-3">
            {MONEY_IN_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-xl border p-3.5 text-xs font-bold text-center transition-all ${
                  type === t
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500 shadow-sm'
                    : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
            required
          />
        </div>

        {type === 'Partner Capital' && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Which Partner is putting money?
            </label>
            <select
              value={partner}
              onChange={(e) => setPartner(e.target.value as PartnerName)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 bg-white"
            >
              {PARTNERS.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
            Amount in ₹ (Rupees)
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-lg font-bold text-gray-400">
              ₹
            </span>
            <input
              type="number"
              step="any"
              placeholder="e.g. 50000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-gray-300 py-3.5 pl-9 pr-4 text-lg font-extrabold text-gray-900 focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
            Received Mode
          </label>
          <div className="grid grid-cols-2 gap-3">
            {MONEY_IN_MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-xl border p-3 text-xs font-bold text-center transition-all ${
                  mode === m
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500'
                    : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {m === 'Cash' ? '💵 Cash' : '🏦 Bank Transfer / UPI'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
            Note / Details
          </label>
          <input
            type="text"
            placeholder="e.g. Initial capital deposited into ICICI Bank"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-emerald-600 py-4 text-sm font-bold text-white shadow-lg hover:bg-emerald-700 active:scale-98 transition-all flex items-center justify-center gap-2"
        >
          <PiggyBank className="h-5 w-5" />
          <span>{submitting ? 'Recording...' : 'Record Money In'}</span>
        </button>
      </form>
    </div>
  );
}
