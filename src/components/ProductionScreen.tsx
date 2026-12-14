'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { DataService } from '@/lib/data-service';
import { formatRupee, formatDate, getTodayDateString, canUserModifyEntry } from '@/lib/constants';
import { ProductionLot, FabricPurchase } from '@/lib/types';
import { Factory, CheckCircle2, AlertCircle, ArrowLeft, Trash2 } from 'lucide-react';

export function ProductionScreen() {
  const { currentUser, setActiveScreen } = useAuth();
  const [productions, setProductions] = useState<ProductionLot[]>([]);
  const [fabrics, setFabrics] = useState<FabricPurchase[]>([]);
  const [lotNumber, setLotNumber] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [selectedFabricId, setSelectedFabricId] = useState('');
  const [metersUsed, setMetersUsed] = useState('');
  const [printingCost, setPrintingCost] = useState('');
  const [stitchingCost, setStitchingCost] = useState('');
  const [packagingCost, setPackagingCost] = useState('');
  const [piecesMade, setPiecesMade] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    const store = await DataService.getAll();
    setProductions(store.productions);
    setFabrics(store.fabrics);
    if (store.fabrics.length > 0 && !selectedFabricId) {
      setSelectedFabricId(store.fabrics[0].id);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Real-time calculations
  const matchedFabric = fabrics.find((f) => f.id === selectedFabricId);
  const fabricPricePerMeter = matchedFabric ? matchedFabric.price_per_meter : 80;
  const numMetersUsed = parseFloat(metersUsed) || 0;
  const fabricCostCalculated = numMetersUsed * fabricPricePerMeter;
  const numPrinting = parseFloat(printingCost) || 0;
  const numStitching = parseFloat(stitchingCost) || 0;
  const numPackaging = parseFloat(packagingCost) || 0;
  const numPiecesMade = parseInt(piecesMade, 10) || 0;

  const totalProductionCost = fabricCostCalculated + numPrinting + numStitching + numPackaging;
  const costPerPiece = numPiecesMade > 0 ? totalProductionCost / numPiecesMade : 0;

  const fabricMetersRemaining = matchedFabric ? matchedFabric.meters - (matchedFabric.meters_used || 0) : 0;
  const newFabricRemaining = fabricMetersRemaining - numMetersUsed;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!lotNumber.trim()) {
      setErrorMsg('Please enter a lot / design name');
      return;
    }
    if (numPiecesMade <= 0) {
      setErrorMsg('Pieces made must be at least 1');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      await DataService.addProduction(
        {
          lot_number: lotNumber,
          date,
          fabric_id: selectedFabricId,
          fabric_name: matchedFabric ? `${matchedFabric.fabric_type} (${matchedFabric.supplier})` : 'General Fabric',
          fabric_meters_used: numMetersUsed,
          printing_cost: numPrinting,
          stitching_cost: numStitching,
          packaging_cost: numPackaging,
          pieces_made: numPiecesMade,
        },
        currentUser
      );

      setSuccessMsg('Production lot created successfully!');
      setLotNumber('');
      setMetersUsed('');
      setPrintingCost('');
      setStitchingCost('');
      setPackagingCost('');
      setPiecesMade('');
      loadData();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: unknown) {
      const errorObject = err as Error;
      setErrorMsg(errorObject?.message || 'Failed to create production lot');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!currentUser) return;
    if (!confirm('Are you sure you want to delete this production lot?')) return;
    await DataService.deleteProduction(id, currentUser);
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
          <Factory className="h-5 w-5 text-amber-600" />
          Production (Lots & Cost Per Piece)
        </h2>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-5">
        <h3 className="text-sm font-black uppercase tracking-wider text-amber-900 border-b pb-2">
          New Production Lot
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
              Lot / Design Name
            </label>
            <input
              type="text"
              placeholder="e.g. Design 01 - Anarkali Kurti"
              value={lotNumber}
              onChange={(e) => setLotNumber(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-bold text-gray-900 focus:border-amber-500 focus:outline-hidden"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-amber-500 focus:outline-hidden"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Select Fabric Used
            </label>
            <select
              value={selectedFabricId}
              onChange={(e) => setSelectedFabricId(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-amber-500 focus:outline-hidden bg-white"
            >
              {fabrics.map((f) => {
                const left = f.meters - (f.meters_used || 0);
                return (
                  <option key={f.id} value={f.id}>
                    {f.fabric_type} ({f.supplier}) - ₹{f.price_per_meter}/m [{left}m in stock]
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Fabric Meters Used
            </label>
            <input
              type="number"
              step="any"
              placeholder="e.g. 120"
              value={metersUsed}
              onChange={(e) => setMetersUsed(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-bold text-gray-900 focus:border-amber-500 focus:outline-hidden"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Printing Cost (₹)
            </label>
            <input
              type="number"
              step="any"
              placeholder="e.g. 3600"
              value={printingCost}
              onChange={(e) => setPrintingCost(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-bold text-gray-900 focus:border-amber-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Stitching Cost (₹)
            </label>
            <input
              type="number"
              step="any"
              placeholder="e.g. 4800"
              value={stitchingCost}
              onChange={(e) => setStitchingCost(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-bold text-gray-900 focus:border-amber-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Packaging Cost (₹)
            </label>
            <input
              type="number"
              step="any"
              placeholder="e.g. 1200"
              value={packagingCost}
              onChange={(e) => setPackagingCost(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-bold text-gray-900 focus:border-amber-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Pieces Made
            </label>
            <input
              type="number"
              placeholder="e.g. 40"
              value={piecesMade}
              onChange={(e) => setPiecesMade(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-bold text-gray-900 focus:border-amber-500 focus:outline-hidden"
              required
            />
          </div>
        </div>

        {/* Auto Calculation Result Display */}
        <div className="rounded-2xl bg-amber-50 p-5 border border-amber-200 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <span className="text-[11px] font-bold text-amber-700 uppercase">Fabric Left After This</span>
            <p className="text-xl font-black text-amber-950">
              {newFabricRemaining >= 0 ? `${newFabricRemaining} meters` : '⚠️ Insufficient fabric'}
            </p>
            <span className="text-[10px] text-amber-600">Fabric cost: {formatRupee(fabricCostCalculated)}</span>
          </div>

          <div>
            <span className="text-[11px] font-bold text-amber-700 uppercase">Total Lot Cost (Auto)</span>
            <p className="text-2xl font-black text-amber-950">{formatRupee(totalProductionCost)}</p>
            <span className="text-[10px] text-amber-600">Fabric + Print + Stitch + Pack</span>
          </div>

          <div>
            <span className="text-[11px] font-bold text-emerald-700 uppercase">Cost Per Piece (Auto)</span>
            <p className="text-2xl font-black text-emerald-800">{formatRupee(costPerPiece)} / pc</p>
            <span className="text-[10px] text-emerald-600">Based on {numPiecesMade} pieces</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-amber-600 py-4 text-sm font-bold text-white shadow-lg hover:bg-amber-700 active:scale-98 transition-all flex items-center justify-center gap-2"
        >
          <Factory className="h-5 w-5" />
          <span>{submitting ? 'Creating...' : 'Save Production Lot'}</span>
        </button>
      </form>

      {/* Production Lots List */}
      <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
        <h3 className="text-base font-bold text-gray-900">Current Production Lots</h3>
        <div className="space-y-3">
          {productions.map((lot) => {
            const piecesLeft = lot.pieces_made - (lot.pieces_sold || 0);
            const canModify = canUserModifyEntry(lot.created_at, lot.created_by, currentUser).allowed;
            return (
              <div
                key={lot.id}
                className="flex flex-col md:flex-row md:items-center justify-between rounded-2xl bg-gray-50 p-4 border border-gray-100 gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-gray-900">{lot.lot_number}</span>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      {lot.pieces_made} pcs made
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Fabric: {lot.fabric_name} ({lot.fabric_meters_used}m) • Cost per piece: <span className="font-bold text-emerald-700">{formatRupee(lot.cost_per_piece)}</span>
                  </p>
                  <p className="text-[11px] font-bold text-amber-700 mt-1">
                    Stock: {piecesLeft} pcs remaining ({lot.pieces_sold || 0} sold)
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end md:self-auto">
                  <span className="text-xs text-gray-400">{formatDate(lot.date)}</span>
                  {canModify && (
                    <button
                      onClick={() => handleDelete(lot.id)}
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
