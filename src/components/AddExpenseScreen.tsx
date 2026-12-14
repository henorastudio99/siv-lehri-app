'use client';

import React, { useState } from 'react';
import { useAuth } from './AuthProvider';
import { DataService } from '@/lib/data-service';
import { PARTNERS, EXPENSE_CATEGORIES, EXPENSE_PAID_FROM, getTodayDateString } from '@/lib/constants';
import { ExpenseCategory, ExpensePaidFrom, PartnerName } from '@/lib/types';
import { Receipt, Camera, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

export function AddExpenseScreen() {
  const { currentUser, setActiveScreen } = useAuth();
  const [date, setDate] = useState(getTodayDateString());
  const [paidBy, setPaidBy] = useState<PartnerName>(currentUser?.name || 'Maulik Gajera');
  const [paidFrom, setPaidFrom] = useState<ExpensePaidFrom>('Own Pocket');
  const [category, setCategory] = useState<ExpenseCategory>('Tea & Food');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [billFile, setBillFile] = useState<File | null>(null);
  const [billPreviewUrl, setBillPreviewUrl] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setBillFile(file);
      const url = await DataService.uploadBillPhoto(file);
      setBillPreviewUrl(url);
    }
  };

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
      await DataService.addExpense(
        {
          date,
          paid_by: paidBy,
          paid_from: paidFrom,
          category,
          amount: numAmount,
          note,
          bill_url: billPreviewUrl,
        },
        currentUser
      );

      setSuccessMsg('Expense added successfully!');
      setTimeout(() => {
        setActiveScreen('home');
      }, 1200);
    } catch (err: unknown) {
      const errorObject = err as Error;
      setErrorMsg(errorObject?.message || 'Failed to save expense');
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
          <Receipt className="h-5 w-5 text-rose-600" />
          Add Expense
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
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-rose-500 focus:outline-hidden focus:ring-1 focus:ring-rose-500"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Who Paid? (Partner Name)
            </label>
            <select
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value as PartnerName)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-rose-500 focus:outline-hidden focus:ring-1 focus:ring-rose-500 bg-white"
            >
              {PARTNERS.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Paid From
            </label>
            <select
              value={paidFrom}
              onChange={(e) => setPaidFrom(e.target.value as ExpensePaidFrom)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-rose-500 focus:outline-hidden focus:ring-1 focus:ring-rose-500 bg-white"
            >
              {EXPENSE_PAID_FROM.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} {opt === 'Own Pocket' ? '(Company owes back)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
            className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-rose-500 focus:outline-hidden focus:ring-1 focus:ring-rose-500 bg-white"
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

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
              placeholder="e.g. 150"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-gray-300 py-3.5 pl-9 pr-4 text-lg font-extrabold text-gray-900 focus:border-rose-500 focus:outline-hidden focus:ring-1 focus:ring-rose-500"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
            Note (What was it for?)
          </label>
          <input
            type="text"
            placeholder="e.g. Tea & snacks for workshop staff"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-rose-500 focus:outline-hidden focus:ring-1 focus:ring-rose-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
            Bill Photo (Optional)
          </label>
          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-all">
              <Camera className="h-4 w-4 text-rose-600" />
              <span>{billFile ? 'Change Bill Photo' : 'Take / Upload Bill Photo'}</span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
            {billFile && <span className="text-xs text-emerald-600 font-bold">✓ Photo attached</span>}
          </div>
          {billPreviewUrl && (
            <div className="mt-3 overflow-hidden rounded-xl border border-gray-200 h-32 w-32 relative">
              <img src={billPreviewUrl} alt="Bill Preview" className="h-full w-full object-cover" />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-rose-600 py-4 text-sm font-bold text-white shadow-lg hover:bg-rose-700 active:scale-98 transition-all flex items-center justify-center gap-2"
        >
          <Receipt className="h-5 w-5" />
          <span>{submitting ? 'Saving...' : 'Save Expense'}</span>
        </button>
      </form>
    </div>
  );
}
