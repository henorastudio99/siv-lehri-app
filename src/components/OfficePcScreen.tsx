'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { DataService } from '@/lib/data-service';
import { PARTNERS, formatRupee, formatDate } from '@/lib/constants';
import { Expense, MoneyIn, FabricPurchase, ProductionLot, Sale, AuditLog } from '@/lib/types';
import {
  Monitor,
  TrendingUp,
  Receipt,
  PiggyBank,
  Scissors,
  Factory,
  ShoppingBag,
  Users,
  Layers,
  Sparkles,
  ArrowRight,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

export function OfficePcScreen() {
  const { setActiveScreen } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [moneyIn, setMoneyIn] = useState<MoneyIn[]>([]);
  const [fabrics, setFabrics] = useState<FabricPurchase[]>([]);
  const [productions, setProductions] = useState<ProductionLot[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    DataService.getAll().then((store) => {
      setExpenses(store.expenses);
      setMoneyIn(store.moneyIn);
      setFabrics(store.fabrics);
      setProductions(store.productions);
      setSales(store.sales);
      setAuditLogs(store.auditLogs);
    });
  }, []);

  const totalSalesRevenue = sales.reduce((a, b) => a + b.total_revenue, 0);
  const totalProfit = sales.reduce((a, b) => a + b.profit, 0);
  const totalExpenses = expenses.reduce((a, b) => a + b.amount, 0);
  const totalCapital = moneyIn.reduce((a, b) => a + b.amount, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      {/* Top Bar for Office PC */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Monitor className="h-6 w-6 text-indigo-600" />
            <h2 className="text-2xl font-black text-gray-900">Office PC Live Command Center</h2>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            SIV LEHRI & CO • High-resolution multi-panel view for office computer
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveScreen('home')}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-all"
          >
            Switch to Mobile View
          </button>
        </div>
      </div>

      {/* 4 Primary Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-blue-600 p-6 text-white shadow-lg">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-100">Total Sales Revenue</p>
          <p className="text-3xl font-black mt-2">{formatRupee(totalSalesRevenue)}</p>
          <span className="text-xs text-blue-200 mt-1 block">{sales.length} transactions recorded</span>
        </div>

        <div className="rounded-3xl bg-emerald-600 p-6 text-white shadow-lg">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">Net Profit</p>
          <p className="text-3xl font-black mt-2">{formatRupee(totalProfit)}</p>
          <span className="text-xs text-emerald-200 mt-1 block">Gross earnings after garment cost</span>
        </div>

        <div className="rounded-3xl bg-rose-600 p-6 text-white shadow-lg">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-100">Total Expenses</p>
          <p className="text-3xl font-black mt-2">{formatRupee(totalExpenses)}</p>
          <span className="text-xs text-rose-200 mt-1 block">{expenses.length} operating expenses</span>
        </div>

        <div className="rounded-3xl bg-indigo-600 p-6 text-white shadow-lg">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-100">Total Capital In</p>
          <p className="text-3xl font-black mt-2">{formatRupee(totalCapital)}</p>
          <span className="text-xs text-indigo-200 mt-1 block">From partner contributions</span>
        </div>
      </div>

      {/* Middle Grid: Live Sales & Production Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart (2 cols) */}
        <div className="lg:col-span-2 rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="text-base font-bold text-gray-900">Live Sales Trends (Recent Lots)</h3>
            <span className="text-xs text-blue-600 font-bold">Auto-updated</span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sales.slice(0, 8).reverse()}>
                <XAxis dataKey="lot_name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatRupee(Number(val))} />
                <Bar dataKey="total_revenue" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Partner Balances Quick Widget */}
        <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="text-base font-bold text-gray-900">Partner Balances</h3>
            <button onClick={() => setActiveScreen('partners')} className="text-xs font-bold text-purple-600">
              Details →
            </button>
          </div>
          <div className="space-y-3">
            {PARTNERS.map((p) => {
              const cap = moneyIn
                .filter((m) => m.type === 'Partner Capital' && m.partner === p.name)
                .reduce((a, b) => a + b.amount, 0);
              const ownExp = expenses
                .filter((e) => e.paid_by === p.name && e.paid_from === 'Own Pocket')
                .reduce((a, b) => a + b.amount, 0);
              const owed = cap + ownExp;
              return (
                <div key={p.name} className="flex items-center justify-between rounded-xl bg-gray-50 p-3">
                  <div>
                    <span className="text-xs font-extrabold text-gray-900">{p.name}</span>
                    <p className="text-[10px] text-gray-500">Capital + Own Pocket</p>
                  </div>
                  <span className="text-xs font-black text-amber-700">{formatRupee(owed)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Live Inventory & Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock Status */}
        <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="text-base font-bold text-gray-900">Production Stock & Remaining Fabric</h3>
            <button onClick={() => setActiveScreen('stock')} className="text-xs font-bold text-indigo-600">
              Full Stock →
            </button>
          </div>
          <div className="space-y-3">
            {productions.slice(0, 4).map((lot) => {
              const pcsLeft = lot.pieces_made - (lot.pieces_sold || 0);
              return (
                <div key={lot.id} className="flex items-center justify-between rounded-xl bg-gray-50 p-3">
                  <div>
                    <span className="text-xs font-bold text-gray-900">{lot.lot_number}</span>
                    <p className="text-[11px] text-gray-500">Cost: ₹{Math.round(lot.cost_per_piece)}/pc</p>
                  </div>
                  <span className="text-xs font-extrabold text-blue-700">{pcsLeft} pcs left</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Audit Log on Office PC */}
        <div className="rounded-3xl bg-gray-900 p-6 text-white shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-rose-400" />
              <h3 className="text-base font-bold text-rose-400">Live Audit Log (Security)</h3>
            </div>
            <span className="text-[10px] text-gray-400">Who changed what</span>
          </div>
          <div className="space-y-2 text-xs">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex items-center justify-between py-1.5 border-b border-gray-800">
                <span className="text-gray-200 font-medium">{log.details}</span>
                <span className="text-[10px] text-gray-500">{formatDate(log.created_at)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
