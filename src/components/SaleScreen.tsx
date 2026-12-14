'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { DataService } from '@/lib/data-service';
import { SALE_CHANNELS, formatRupee, formatDate, getTodayDateString, canUserModifyEntry } from '@/lib/constants';
import { Sale, ProductionLot } from '@/lib/types';
import { ShoppingBag, CheckCircle2, AlertCircle, ArrowLeft, Trash2, TrendingUp } from 'lucide-react';

export function SaleScreen() {
  const { currentUser, setActiveScreen } = useAuth();
  const [sales, setSales] = useState<Sale[]>([]);
  const [productions, setProductions] = useState<ProductionLot[]>([]);
  const [date, setDate] = useState(getTodayDateString());
  const [selectedLotId, setSelectedLotId] = useState('');
  const [piecesSold, setPiecesSold] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [whereSold, setWhereSold] = useState(SALE_CHANNELS[0]);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    const store = await DataService.getAll();
    setSales(store.sales);
    setProductions(store.productions);
    if (store.productions.length > 0 && !selectedLotId) {
      setSelectedLotId(store.productions[0].id);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Real-time profit and margin calculations
  const matchedLot = productions.find((p) => p.id === selectedLotId);
  const numPieces = parseInt(piecesSold, 10) || 0;
  const numPrice = parseFloat(sellingPrice) || 0;
  const lotCostPerPiece = matchedLot ? matchedLot.cost_per_piece : 0;

  const totalRevenue = numPieces * numPrice;
  const totalCost = numPieces * lotCostPerPiece;
  const autoProfit = totalRevenue - totalCost;
  const autoMarginPercent = totalRevenue > 0 ? Math.round((autoProfit / totalRevenue) * 1000) / 10 : 0;

  const piecesInStock = matchedLot ? matchedLot.pieces_made - (matchedLot.pieces_sold || 0) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (numPieces <= 0 || numPrice <= 0) {
      setErrorMsg('Please enter valid pieces sold and selling price');
      return;
    }
    if (!matchedLot) {
      setErrorMsg('Please select a production lot/design');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      await DataService.addSale(
        {
          date,
          lot_id: selectedLotId,
          lot_name: matchedLot.lot_number,
          pieces_sold: numPieces,
          selling_price_per_piece: numPrice,
          where_sold: whereSold,
          note,
        },
        currentUser
      );

      setSuccessMsg('Sale recorded successfully!');
      setPiecesSold('');
      setSellingPrice('');
      setNote('');
      loadData();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: unknown) {
      const errorObject = err as Error;
      setErrorMsg(errorObject?.message || 'Failed to record sale');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!currentUser) return;
    if (!confirm('Are you sure you want to delete this sale entry?')) return;
    await DataService.deleteSale(id, currentUser);
    loadData();
  };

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
          <ShoppingBag className="h-5 w-5 text-blue-600" />
          Record Sale (Garments Sold)
        </h2>
      </div>

      {/* Sale Form */}
      <form onSubmit={handleSubmit} className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-5">
        <h3 className="text-sm font-black uppercase tracking-wider text-blue-900 border-b pb-2">
          New Garment Sale
        </h3>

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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-blue-500 focus:outline-hidden"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Select Design / Lot
            </label>
            <select
              value={selectedLotId}
              onChange={(e) => setSelectedLotId(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-blue-500 focus:outline-hidden bg-white"
            >
              {productions.map((p) => {
                const left = p.pieces_made - (p.pieces_sold || 0);
                return (
                  <option key={p.id} value={p.id}>
                    {p.lot_number} ({left} pcs in stock • Cost ₹{p.cost_per_piece}/pc)
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Pieces Sold
            </label>
            <input
              type="number"
              placeholder="e.g. 10"
              value={piecesSold}
              onChange={(e) => setPiecesSold(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-bold text-gray-900 focus:border-blue-500 focus:outline-hidden"
              required
            />
            {matchedLot && (
              <span className="text-[11px] text-gray-500 mt-1 block">
                Available in stock: <span className="font-bold">{piecesInStock} pcs</span>
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Selling Price Per Piece (₹)
            </label>
            <input
              type="number"
              step="any"
              placeholder="e.g. 950"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-bold text-gray-900 focus:border-blue-500 focus:outline-hidden"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Where Sold?
            </label>
            <select
              value={whereSold}
              onChange={(e) => setWhereSold(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-blue-500 focus:outline-hidden bg-white"
            >
              {SALE_CHANNELS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
            Customer / Bill Note (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Sold to regular retail customer or invoice #108"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-blue-500 focus:outline-hidden"
          />
        </div>

        {/* Auto Calculation Result Display */}
        <div className="rounded-2xl bg-blue-50 p-5 border border-blue-200 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <span className="text-[11px] font-bold text-blue-700 uppercase">Total Revenue (Auto)</span>
            <p className="text-2xl font-black text-blue-950">{formatRupee(totalRevenue)}</p>
            <span className="text-[10px] text-blue-600">{numPieces} pcs × ₹{numPrice}</span>
          </div>

          <div>
            <span className="text-[11px] font-bold text-emerald-700 uppercase">Total Profit (Auto)</span>
            <p className="text-2xl font-black text-emerald-800">{formatRupee(autoProfit)}</p>
            <span className="text-[10px] text-emerald-600">Cost: ₹{Math.round(lotCostPerPiece)}/pc</span>
          </div>

          <div>
            <span className="text-[11px] font-bold text-purple-700 uppercase">Profit Margin % (Auto)</span>
            <div className="flex items-center gap-2 mt-0.5">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <p className="text-2xl font-black text-purple-900">{autoMarginPercent}%</p>
            </div>
            <span className="text-[10px] text-purple-600">Net margin on selling price</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-blue-600 py-4 text-sm font-bold text-white shadow-lg hover:bg-blue-700 active:scale-98 transition-all flex items-center justify-center gap-2"
        >
          <ShoppingBag className="h-5 w-5" />
          <span>{submitting ? 'Recording...' : 'Record Sale'}</span>
        </button>
      </form>

      {/* Recent Sales History */}
      <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
        <h3 className="text-base font-bold text-gray-900">Recent Sales History</h3>
        <div className="space-y-3">
          {sales.map((sale) => {
            const canModify = canUserModifyEntry(sale.created_at, sale.created_by, currentUser).allowed;
            return (
              <div
                key={sale.id}
                className="flex flex-col md:flex-row md:items-center justify-between rounded-2xl bg-gray-50 p-4 border border-gray-100 gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-gray-900">{sale.lot_name}</span>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                      {sale.where_sold}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Sold {sale.pieces_sold} pcs @ ₹{sale.selling_price_per_piece} = <span className="font-bold text-gray-900">{formatRupee(sale.total_revenue)}</span>
                  </p>
                  <p className="text-[11px] font-bold text-emerald-700 mt-0.5">
                    Profit: {formatRupee(sale.profit)} ({sale.margin_percent}% margin)
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end md:self-auto">
                  <span className="text-xs text-gray-400">{formatDate(sale.date)}</span>
                  {canModify && (
                    <button
                      onClick={() => handleDelete(sale.id)}
                      title="Delete"
                      className="rounded-lg p-2 text-gray-400 hover:bg-red-100 hover:text-red-600 transition-all"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
