'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { DataService } from '@/lib/data-service';
import { PARTNERS, formatRupee, formatDate, getTodayDateString } from '@/lib/constants';
import { PartnerName, Expense, MoneyIn, PartnerPayout } from '@/lib/types';
import { Users, ArrowLeft, ArrowUpRight, ArrowDownRight, Wallet, CheckCircle2 } from 'lucide-react';

export function PartnerAccountScreen() {
  const { currentUser, setActiveScreen } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [moneyIn, setMoneyIn] = useState<MoneyIn[]>([]);
  const [payouts, setPayouts] = useState<PartnerPayout[]>([]);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutPartner, setPayoutPartner] = useState<PartnerName>('Maulik Gajera');
  const [payoutMode, setPayoutMode] = useState<'Cash' | 'Bank'>('Bank');
  const [payoutNote, setPayoutNote] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = async () => {
    const store = await DataService.getAll();
    setExpenses(store.expenses);
    setMoneyIn(store.moneyIn);
    setPayouts(store.payouts);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRecordPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const num = parseFloat(payoutAmount);
    if (isNaN(num) || num <= 0) return;

    await DataService.addPartnerPayout(
      {
        date: getTodayDateString(),
        partner: payoutPartner,
        amount: num,
        mode: payoutMode,
        note: payoutNote || 'Reimbursement / Payout',
      },
      currentUser
    );

    setSuccessMsg(`Recorded payout of ₹${num} to ${payoutPartner}`);
    setPayoutAmount('');
    setPayoutNote('');
    loadData();
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // Compute stats per partner
  const partnerSummaries = PARTNERS.map((p) => {
    const name = p.name;

    // Capital put in
    const capitalPutIn = moneyIn
      .filter((m) => m.type === 'Partner Capital' && m.partner === name)
      .reduce((acc, curr) => acc + curr.amount, 0);

    // Expenses paid from "Own Pocket"
    const ownPocketExpenses = expenses
      .filter((e) => e.paid_by === name && e.paid_from === 'Own Pocket')
      .reduce((acc, curr) => acc + curr.amount, 0);

    // Total money company owes back (Capital + Own pocket expenses)
    const totalCompanyOwes = capitalPutIn + ownPocketExpenses;

    // Total payouts/reimbursements taken out
    const totalTaken = payouts
      .filter((po) => po.partner === name)
      .reduce((acc, curr) => acc + curr.amount, 0);

    // Net balance (what company owes them minus what they took)
    const netBalance = totalCompanyOwes - totalTaken;

    return {
      name: p.name,
      role: p.role,
      capitalPutIn,
      ownPocketExpenses,
      totalCompanyOwes,
      totalTaken,
      netBalance,
    };
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveScreen('home')}
          className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </button>
        <h2 className="text-lg font-black text-gray-950 flex items-center gap-2">
          <Users className="h-5 w-5 text-purple-600" />
          Partner Accounts (Who Should Get How Much)
        </h2>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {partnerSummaries.map((ps) => (
          <div
            key={ps.name}
            className={`rounded-3xl p-5 border shadow-sm flex flex-col justify-between ${
              ps.netBalance > 0
                ? 'bg-amber-50/50 border-amber-200'
                : 'bg-white border-gray-200'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-extrabold text-sm text-gray-900">{ps.name}</span>
                <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800">
                  {ps.role === 'admin' ? 'Admin' : 'Partner'}
                </span>
              </div>
              <div className="space-y-1 text-xs text-gray-600 my-3">
                <div className="flex justify-between">
                  <span>Capital Put In:</span>
                  <span className="font-bold text-gray-900">{formatRupee(ps.capitalPutIn)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Own Pocket Spent:</span>
                  <span className="font-bold text-gray-900">{formatRupee(ps.ownPocketExpenses)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Payouts Taken:</span>
                  <span className="font-bold text-gray-900">{formatRupee(ps.totalTaken)}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200/80 pt-3 mt-2">
              <span className="text-[11px] font-bold text-gray-500 uppercase">Company Owes Partner</span>
              <p className={`text-xl font-black mt-0.5 ${ps.netBalance >= 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                {formatRupee(ps.netBalance)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Admin Record Payout Form */}
      {(currentUser?.role === 'admin' || currentUser?.name === 'Maulik Gajera') && (
        <form onSubmit={handleRecordPayout} className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-purple-900 border-b pb-2">
            Record Partner Payout / Reimbursement
          </h3>

          {successMsg && (
            <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-4 text-emerald-800 text-sm font-bold border border-emerald-200">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Partner
              </label>
              <select
                value={payoutPartner}
                onChange={(e) => setPayoutPartner(e.target.value as PartnerName)}
                className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-purple-500 focus:outline-hidden bg-white"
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
                Amount Paid (₹)
              </label>
              <input
                type="number"
                step="any"
                placeholder="e.g. 5000"
                value={payoutAmount}
                onChange={(e) => setPayoutAmount(e.target.value)}
                className="w-full rounded-xl border border-gray-300 p-3 text-sm font-bold text-gray-900 focus:border-purple-500 focus:outline-hidden"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Mode
              </label>
              <select
                value={payoutMode}
                onChange={(e) => setPayoutMode(e.target.value as 'Cash' | 'Bank')}
                className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-purple-500 focus:outline-hidden bg-white"
              >
                <option value="Bank">Bank Transfer / UPI</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Note
            </label>
            <input
              type="text"
              placeholder="e.g. Reimbursement for printing expenses"
              value={payoutNote}
              onChange={(e) => setPayoutNote(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-purple-500 focus:outline-hidden"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-purple-600 py-3.5 text-sm font-bold text-white shadow-md hover:bg-purple-700 transition-all"
          >
            Record Payout / Repayment
          </button>
        </form>
      )}

      {/* Payouts History */}
      <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
        <h3 className="text-base font-bold text-gray-900">Partner Payouts & Reimbursements History</h3>
        {payouts.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">No payouts recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {payouts.map((po) => (
              <div key={po.id} className="flex items-center justify-between rounded-2xl bg-gray-50 p-4 border border-gray-100">
                <div>
                  <p className="text-sm font-bold text-gray-900">{po.partner} received {formatRupee(po.amount)}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{po.note} [{po.mode}]</p>
                </div>
                <span className="text-xs text-gray-400">{formatDate(po.date)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
