'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { DataService } from '@/lib/data-service';
import {
  Expense,
  MoneyIn,
  FabricPurchase,
  ProductionLot,
  Sale,
  PartnerPayout,
  AuditLog,
} from '@/lib/types';
import { formatRupee, formatDate, canUserModifyEntry } from '@/lib/constants';
import {
  Receipt,
  PiggyBank,
  Scissors,
  Factory,
  ShoppingBag,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Clock,
  Sparkles,
  Trash2,
  FileText,
  CheckCircle2,
  AlertCircle,
  Monitor,
} from 'lucide-react';

export function HomeScreen() {
  const { currentUser, setActiveScreen } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [moneyIn, setMoneyIn] = useState<MoneyIn[]>([]);
  const [fabrics, setFabrics] = useState<FabricPurchase[]>([]);
  const [productions, setProductions] = useState<ProductionLot[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const store = await DataService.getAll();
    setExpenses(store.expenses);
    setMoneyIn(store.moneyIn);
    setFabrics(store.fabrics);
    setProductions(store.productions);
    setSales(store.sales);
    setAuditLogs(store.auditLogs);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Calculate summary stats
  const totalExpenseAmount = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const totalMoneyInAmount = moneyIn.reduce((acc, curr) => acc + curr.amount, 0);
  const totalSalesRevenue = sales.reduce((acc, curr) => acc + curr.total_revenue, 0);
  const totalProfit = sales.reduce((acc, curr) => acc + curr.profit, 0);

  // Combine recent activities for the live feed
  const feedItems = [
    ...expenses.map((e) => ({
      id: e.id,
      type: 'expense' as const,
      date: e.created_at,
      title: `${e.created_by || e.paid_by} spent ${formatRupee(e.amount)} on ${e.category}`,
      subtitle: `${e.note || 'No note'} (${e.paid_from})`,
      canDelete: canUserModifyEntry(e.created_at, e.created_by, currentUser).allowed,
      raw: e,
    })),
    ...moneyIn.map((m) => ({
      id: m.id,
      type: 'money_in' as const,
      date: m.created_at,
      title: `${m.partner || 'Partner'} added ${formatRupee(m.amount)} (${m.type})`,
      subtitle: `${m.note || ''} [${m.mode}]`,
      canDelete: canUserModifyEntry(m.created_at, m.created_by, currentUser).allowed,
      raw: m,
    })),
    ...sales.map((s) => ({
      id: s.id,
      type: 'sale' as const,
      date: s.created_at,
      title: `Sold ${s.pieces_sold} pcs of ${s.lot_name} for ${formatRupee(s.total_revenue)}`,
      subtitle: `Sold at ${s.where_sold} • Profit: ${formatRupee(s.profit)}`,
      canDelete: canUserModifyEntry(s.created_at, s.created_by, currentUser).allowed,
      raw: s,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleDelete = async (type: string, id: string) => {
    if (!currentUser) return;
    if (!confirm('Are you sure you want to delete this entry?')) return;

    if (type === 'expense') {
      await DataService.deleteExpense(id, currentUser);
    } else if (type === 'money_in') {
      await DataService.deleteMoneyIn(id, currentUser);
    } else if (type === 'sale') {
      await DataService.deleteSale(id, currentUser);
    }
    loadData();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-rose-600 to-pink-600 p-6 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold uppercase tracking-wide">
                {currentUser?.name || 'Partner'}
              </span>
              <span className="text-xs text-rose-100">• SIV LEHRI & CO</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight">
              Women's Clothing Business
            </h2>
            <p className="mt-1 text-sm text-rose-100">
              Tap any big button below to add expense, sale, fabric or production instantly.
            </p>
          </div>
          <button
            onClick={() => setActiveScreen('office_pc')}
            className="self-start md:self-auto rounded-xl bg-white/15 px-4 py-3 text-xs font-bold text-white hover:bg-white/25 transition-all backdrop-blur-sm border border-white/20 flex items-center gap-2"
          >
            <span>Switch to Office PC Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Quick Stats Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-200">
          <p className="text-[11px] font-bold uppercase text-gray-500">Total Money In</p>
          <p className="text-xl font-black text-emerald-600 mt-1">{formatRupee(totalMoneyInAmount)}</p>
          <span className="text-[10px] text-gray-400">Capital & Income</span>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-200">
          <p className="text-[11px] font-bold uppercase text-gray-500">Total Sales</p>
          <p className="text-xl font-black text-blue-600 mt-1">{formatRupee(totalSalesRevenue)}</p>
          <span className="text-[10px] text-gray-400">{sales.length} orders recorded</span>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-200">
          <p className="text-[11px] font-bold uppercase text-gray-500">Total Expenses</p>
          <p className="text-xl font-black text-rose-600 mt-1">{formatRupee(totalExpenseAmount)}</p>
          <span className="text-[10px] text-gray-400">{expenses.length} expense items</span>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-200">
          <p className="text-[11px] font-bold uppercase text-gray-500">Net Profit</p>
          <p className="text-xl font-black text-purple-600 mt-1">{formatRupee(totalProfit)}</p>
          <span className="text-[10px] text-gray-400">From sales revenue</span>
        </div>
      </div>

      {/* BIG BUTTONS (Phone App Style) */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 px-1">
          Quick Actions (Tap to Add)
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <button
            onClick={() => setActiveScreen('expense')}
            className="flex flex-col items-center justify-center rounded-2xl bg-rose-500 p-5 text-white shadow-md hover:bg-rose-600 active:scale-95 transition-all text-center group"
          >
            <div className="mb-2 rounded-xl bg-white/20 p-3 group-hover:scale-110 transition-transform">
              <Receipt className="h-7 w-7 text-white" />
            </div>
            <span className="text-sm font-extrabold">Add Expense</span>
            <span className="text-[10px] text-rose-100 mt-0.5">Tea, bills, salary</span>
          </button>

          <button
            onClick={() => setActiveScreen('money_in')}
            className="flex flex-col items-center justify-center rounded-2xl bg-emerald-600 p-5 text-white shadow-md hover:bg-emerald-700 active:scale-95 transition-all text-center group"
          >
            <div className="mb-2 rounded-xl bg-white/20 p-3 group-hover:scale-110 transition-transform">
              <PiggyBank className="h-7 w-7 text-white" />
            </div>
            <span className="text-sm font-extrabold">Add Money In</span>
            <span className="text-[10px] text-emerald-100 mt-0.5">Partner capital</span>
          </button>

          <button
            onClick={() => setActiveScreen('fabric')}
            className="flex flex-col items-center justify-center rounded-2xl bg-indigo-600 p-5 text-white shadow-md hover:bg-indigo-700 active:scale-95 transition-all text-center group"
          >
            <div className="mb-2 rounded-xl bg-white/20 p-3 group-hover:scale-110 transition-transform">
              <Scissors className="h-7 w-7 text-white" />
            </div>
            <span className="text-sm font-extrabold">Buy Fabric</span>
            <span className="text-[10px] text-indigo-100 mt-0.5">Rolls & meters</span>
          </button>

          <button
            onClick={() => setActiveScreen('production')}
            className="flex flex-col items-center justify-center rounded-2xl bg-amber-600 p-5 text-white shadow-md hover:bg-amber-700 active:scale-95 transition-all text-center group"
          >
            <div className="mb-2 rounded-xl bg-white/20 p-3 group-hover:scale-110 transition-transform">
              <Factory className="h-7 w-7 text-white" />
            </div>
            <span className="text-sm font-extrabold">Production</span>
            <span className="text-[10px] text-amber-100 mt-0.5">Lots & pieces</span>
          </button>

          <button
            onClick={() => setActiveScreen('sale')}
            className="flex flex-col items-center justify-center rounded-2xl bg-blue-600 p-5 text-white shadow-md hover:bg-blue-700 active:scale-95 transition-all text-center group col-span-2 md:col-span-1"
          >
            <div className="mb-2 rounded-xl bg-white/20 p-3 group-hover:scale-110 transition-transform">
              <ShoppingBag className="h-7 w-7 text-white" />
            </div>
            <span className="text-sm font-extrabold">Sale</span>
            <span className="text-[10px] text-blue-100 mt-0.5">Record garment sale</span>
          </button>
        </div>
      </div>

      {/* Secondary Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveScreen('partners')}
          className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm border border-gray-200 hover:border-gray-300 text-left transition-all"
        >
          <div>
            <p className="text-xs font-bold text-gray-900">Partner Accounts</p>
            <p className="text-[11px] text-gray-500 mt-0.5">Who owes what</p>
          </div>
          <ArrowRight className="h-4 w-4 text-gray-400" />
        </button>

        <button
          onClick={() => setActiveScreen('stock')}
          className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm border border-gray-200 hover:border-gray-300 text-left transition-all"
        >
          <div>
            <p className="text-xs font-bold text-gray-900">Live Stock</p>
            <p className="text-[11px] text-gray-500 mt-0.5">Fabric & pieces left</p>
          </div>
          <ArrowRight className="h-4 w-4 text-gray-400" />
        </button>

        <button
          onClick={() => setActiveScreen('reports')}
          className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm border border-gray-200 hover:border-gray-300 text-left transition-all"
        >
          <div>
            <p className="text-xs font-bold text-gray-900">Reports & Charts</p>
            <p className="text-[11px] text-gray-500 mt-0.5">Excel download</p>
          </div>
          <ArrowRight className="h-4 w-4 text-gray-400" />
        </button>

        <button
          onClick={() => setActiveScreen('office_pc')}
          className="flex items-center justify-between rounded-2xl bg-indigo-50 p-4 shadow-sm border border-indigo-200 hover:bg-indigo-100 text-left transition-all"
        >
          <div>
            <p className="text-xs font-bold text-indigo-900">Office PC View</p>
            <p className="text-[11px] text-indigo-600 mt-0.5">Big Dashboard</p>
          </div>
          <Monitor className="h-4 w-4 text-indigo-600" />
        </button>
      </div>

      {/* Live Feed of Recent Entries */}
      <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-rose-600" />
            <h3 className="text-base font-bold text-gray-900">Live Recent Entries</h3>
          </div>
          <span className="text-xs text-gray-500">Real-time log for all 4 partners</span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-gray-400">Loading entries...</div>
        ) : feedItems.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-gray-500">No entries yet today. Tap a button above to add one!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {feedItems.slice(0, 10).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl bg-gray-50 p-4 border border-gray-100 hover:bg-gray-100/70 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white ${
                      item.type === 'expense'
                        ? 'bg-rose-500'
                        : item.type === 'money_in'
                        ? 'bg-emerald-600'
                        : 'bg-blue-600'
                    }`}
                  >
                    {item.type === 'expense' && <Receipt className="h-4 w-4" />}
                    {item.type === 'money_in' && <PiggyBank className="h-4 w-4" />}
                    {item.type === 'sale' && <ShoppingBag className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{item.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{item.subtitle}</p>
                    <p className="text-[10px] text-gray-400 mt-1">{formatDate(item.date)}</p>
                  </div>
                </div>

                {item.canDelete && (
                  <button
                    onClick={() => handleDelete(item.type, item.id)}
                    title="Delete entry (You have edit rights)"
                    className="rounded-lg p-2 text-gray-400 hover:bg-red-100 hover:text-red-600 transition-all"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Audit Log summary */}
      <div className="rounded-3xl bg-gray-900 p-6 text-white shadow-md space-y-3">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-rose-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-rose-400">
              Activity & Change Log
            </h3>
          </div>
          <span className="text-[11px] text-gray-400">Who changed what</span>
        </div>
        <div className="space-y-2 text-xs text-gray-300">
          {auditLogs.slice(0, 5).map((log) => (
            <div key={log.id} className="flex items-center justify-between py-1 border-b border-gray-800/50">
              <span className="font-medium text-white">{log.details}</span>
              <span className="text-[10px] text-gray-400">{formatDate(log.created_at)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
