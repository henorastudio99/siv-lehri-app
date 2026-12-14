'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { DataService } from '@/lib/data-service';
import { formatRupee, formatDate, getTodayDateString } from '@/lib/constants';
import { Expense, MoneyIn, Sale, ProductionLot } from '@/lib/types';
import { BarChart3, ArrowLeft, Download, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export function ReportsScreen() {
  const { setActiveScreen } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [moneyIn, setMoneyIn] = useState<MoneyIn[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [productions, setProductions] = useState<ProductionLot[]>([]);
  const [filterPeriod, setFilterPeriod] = useState<'all' | 'week' | 'month' | 'year'>('all');

  const loadData = async () => {
    const store = await DataService.getAll();
    setExpenses(store.expenses);
    setMoneyIn(store.moneyIn);
    setSales(store.sales);
    setProductions(store.productions);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter based on period
  const now = new Date();
  const filteredSales = sales.filter((s) => {
    if (filterPeriod === 'all') return true;
    const d = new Date(s.date);
    if (filterPeriod === 'week') {
      const diffDays = (now.getTime() - d.getTime()) / (1000 * 3600 * 24);
      return diffDays <= 7;
    }
    if (filterPeriod === 'month') {
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
    if (filterPeriod === 'year') {
      return d.getFullYear() === now.getFullYear();
    }
    return true;
  });

  const filteredExpenses = expenses.filter((e) => {
    if (filterPeriod === 'all') return true;
    const d = new Date(e.date);
    if (filterPeriod === 'week') {
      const diffDays = (now.getTime() - d.getTime()) / (1000 * 3600 * 24);
      return diffDays <= 7;
    }
    if (filterPeriod === 'month') {
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
    if (filterPeriod === 'year') {
      return d.getFullYear() === now.getFullYear();
    }
    return true;
  });

  const totalExpense = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  const totalIncome = moneyIn.reduce((acc, curr) => acc + curr.amount, 0);
  const totalSalesRevenue = filteredSales.reduce((acc, curr) => acc + curr.total_revenue, 0);
  const totalProfit = filteredSales.reduce((acc, curr) => acc + curr.profit, 0);

  // Expense by category data for chart
  const expenseByCategory: Record<string, number> = {};
  filteredExpenses.forEach((e) => {
    expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + e.amount;
  });

  const pieData = Object.keys(expenseByCategory).map((cat) => ({
    name: cat,
    value: expenseByCategory[cat],
  }));

  const COLORS = ['#e11d48', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6'];

  // Best selling design
  const designSales: Record<string, { pcs: number; revenue: number }> = {};
  sales.forEach((s) => {
    if (!designSales[s.lot_name]) {
      designSales[s.lot_name] = { pcs: 0, revenue: 0 };
    }
    designSales[s.lot_name].pcs += s.pieces_sold;
    designSales[s.lot_name].revenue += s.total_revenue;
  });

  let bestDesign = 'None yet';
  let maxPcs = 0;
  Object.keys(designSales).forEach((des) => {
    if (designSales[des].pcs > maxPcs) {
      maxPcs = designSales[des].pcs;
      bestDesign = `${des} (${maxPcs} pcs sold)`;
    }
  });

  // Download Excel / CSV handler
  const handleDownloadExcel = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += '--- SIV LEHRI & CO FINANCIAL REPORT ---\r\n\r\n';
    csvContent += 'SALES DATA\r\nDate,Lot/Design,Pieces Sold,Price/Pc,Revenue,Profit,Where Sold\r\n';
    sales.forEach((s) => {
      csvContent += `${s.date},"${s.lot_name}",${s.pieces_sold},${s.selling_price_per_piece},${s.total_revenue},${s.profit},"${s.where_sold}"\r\n`;
    });

    csvContent += '\r\nEXPENSES DATA\r\nDate,Paid By,Paid From,Category,Amount,Note\r\n';
    expenses.forEach((e) => {
      csvContent += `${e.date},"${e.paid_by}","${e.paid_from}","${e.category}",${e.amount},"${e.note || ''}"\r\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SivLehri_Report_${getTodayDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <button
          onClick={() => setActiveScreen('home')}
          className="self-start flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </button>
        <div className="flex items-center gap-2">
          {/* Period selector */}
          {(['all', 'week', 'month', 'year'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setFilterPeriod(p)}
              className={`rounded-xl px-3 py-2 text-xs font-bold uppercase transition-all ${
                filterPeriod === p
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={handleDownloadExcel}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-emerald-700 transition-all"
          >
            <Download className="h-4 w-4" />
            <span>Download Excel (CSV)</span>
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-white p-5 shadow-sm border border-gray-200">
          <p className="text-[11px] font-bold uppercase text-gray-500">Total Sales Revenue</p>
          <p className="text-2xl font-black text-blue-600 mt-1">{formatRupee(totalSalesRevenue)}</p>
          <span className="text-[10px] text-gray-400">{filteredSales.length} orders</span>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-sm border border-gray-200">
          <p className="text-[11px] font-bold uppercase text-gray-500">Net Profit</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">{formatRupee(totalProfit)}</p>
          <span className="text-[10px] text-gray-400">After deducting garment costs</span>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-sm border border-gray-200">
          <p className="text-[11px] font-bold uppercase text-gray-500">Total Expenses</p>
          <p className="text-2xl font-black text-rose-600 mt-1">{formatRupee(totalExpense)}</p>
          <span className="text-[10px] text-gray-400">{filteredExpenses.length} expense entries</span>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-sm border border-gray-200">
          <p className="text-[11px] font-bold uppercase text-gray-500">Best Selling Design</p>
          <p className="text-sm font-black text-purple-700 mt-1.5 truncate">{bestDesign}</p>
          <span className="text-[10px] text-gray-400">Top customer demand</span>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Expenses by Category */}
        <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
          <h3 className="text-base font-bold text-gray-900">Expenses by Category</h3>
          {pieData.length === 0 ? (
            <p className="text-sm text-gray-400 py-12 text-center">No expense data for this period.</p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) => percent !== undefined ? `${name} (${Math.round(percent * 100)}%)` : `${name}`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatRupee(Number(val))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Sales Revenue Bar Chart */}
        <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
          <h3 className="text-base font-bold text-gray-900">Recent Sales Revenue (₹)</h3>
          {filteredSales.length === 0 ? (
            <p className="text-sm text-gray-400 py-12 text-center">No sales data for this period.</p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredSales.slice(0, 7).reverse()}>
                  <XAxis dataKey="lot_name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(val) => formatRupee(Number(val))} />
                  <Bar dataKey="total_revenue" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
