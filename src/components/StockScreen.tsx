'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { DataService } from '@/lib/data-service';
import { FabricPurchase, ProductionLot } from '@/lib/types';
import { Layers, ArrowLeft, Scissors, Factory } from 'lucide-react';

export function StockScreen() {
  const { setActiveScreen } = useAuth();
  const [fabrics, setFabrics] = useState<FabricPurchase[]>([]);
  const [productions, setProductions] = useState<ProductionLot[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const store = await DataService.getAll();
    setFabrics(store.fabrics);
    setProductions(store.productions);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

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
          <Layers className="h-5 w-5 text-indigo-600" />
          Live Stock (Fabric Left & Pieces Left)
        </h2>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-gray-400">Loading stock data...</div>
      ) : (
        <div className="space-y-6">
          {/* Fabric Left */}
          <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
            <div className="flex items-center gap-2 border-b pb-3">
              <Scissors className="h-5 w-5 text-indigo-600" />
              <h3 className="text-base font-bold text-gray-900">Fabric Rolls & Meters Remaining</h3>
            </div>

            {fabrics.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No fabric purchases recorded.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fabrics.map((f) => {
                  const used = f.meters_used || 0;
                  const left = f.meters - used;
                  const percentLeft = f.meters > 0 ? Math.round((left / f.meters) * 100) : 0;
                  return (
                    <div key={f.id} className="rounded-2xl bg-gray-50 p-4 border border-gray-100 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm text-gray-900">{f.fabric_type}</span>
                        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                          {f.supplier}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>Total Purchased: <b>{f.meters}m</b></span>
                        <span>Used in Production: <b>{used}m</b></span>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-indigo-700">Left in Stock:</span>
                          <span className={left > 0 ? 'text-emerald-700' : 'text-red-600'}>
                            {left} meters ({percentLeft}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${left > 0 ? 'bg-indigo-600' : 'bg-red-500'}`}
                            style={{ width: `${Math.max(0, Math.min(100, percentLeft))}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Garments / Pieces Left per Lot */}
          <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
            <div className="flex items-center gap-2 border-b pb-3">
              <Factory className="h-5 w-5 text-amber-600" />
              <h3 className="text-base font-bold text-gray-900">Garment Pieces Left per Lot / Design</h3>
            </div>

            {productions.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No production lots recorded.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {productions.map((p) => {
                  const sold = p.pieces_sold || 0;
                  const left = p.pieces_made - sold;
                  const percentSold = p.pieces_made > 0 ? Math.round((sold / p.pieces_made) * 100) : 0;
                  return (
                    <div key={p.id} className="rounded-2xl bg-gray-50 p-4 border border-gray-100 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm text-gray-900">{p.lot_number}</span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          Cost: ₹{Math.round(p.cost_per_piece)}/pc
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>Total Made: <b>{p.pieces_made} pcs</b></span>
                        <span>Sold: <b>{sold} pcs</b></span>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-amber-700">Pieces Left in Stock:</span>
                          <span className={left > 0 ? 'text-blue-700' : 'text-gray-400'}>
                            {left} pcs ({100 - percentSold}% left)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${Math.max(0, Math.min(100, percentSold))}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
