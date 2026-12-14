'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { DataService } from '@/lib/data-service';
import { FABRIC_TYPES, formatRupee, formatDate, getTodayDateString, canUserModifyEntry } from '@/lib/constants';
import { FabricPurchase } from '@/lib/types';
import { Scissors, Camera, CheckCircle2, AlertCircle, ArrowLeft, Trash2 } from 'lucide-react';

export function FabricScreen() {
  const { currentUser, setActiveScreen } = useAuth();
  const [fabrics, setFabrics] = useState<FabricPurchase[]>([]);
  const [date, setDate] = useState(getTodayDateString());
  const [supplier, setSupplier] = useState('');
  const [fabricType, setFabricType] = useState(FABRIC_TYPES[0]);
  const [meters, setMeters] = useState('');
  const [pricePerMeter, setPricePerMeter] = useState('');
  const [transportCost, setTransportCost] = useState('');
  const [billFile, setBillFile] = useState<File | null>(null);
  const [billPreviewUrl, setBillPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadFabrics = async () => {
    const store = await DataService.getAll();
    setFabrics(store.fabrics);
  };

  useEffect(() => {
    loadFabrics();
  }, []);

  // Live auto-calculated totals
  const numMeters = parseFloat(meters) || 0;
  const numPrice = parseFloat(pricePerMeter) || 0;
  const numTransport = parseFloat(transportCost) || 0;
  const autoFabricTotal = numMeters * numPrice;
  const autoGrandTotal = autoFabricTotal + numTransport;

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
    if (numMeters <= 0 || numPrice <= 0) {
      setErrorMsg('Please enter valid meters and price per meter');
      return;
    }
    if (!supplier.trim()) {
      setErrorMsg('Please enter supplier name');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      await DataService.addFabric(
        {
          date,
          supplier,
          fabric_type: fabricType,
          meters: numMeters,
          price_per_meter: numPrice,
          transport_cost: numTransport,
          bill_url: billPreviewUrl,
        },
        currentUser
      );

      setSuccessMsg('Fabric purchase saved successfully!');
      setSupplier('');
      setMeters('');
      setPricePerMeter('');
      setTransportCost('');
      setBillFile(null);
      setBillPreviewUrl('');
      loadFabrics();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: unknown) {
      const errorObject = err as Error;
      setErrorMsg(errorObject?.message || 'Failed to save fabric purchase');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!currentUser) return;
    if (!confirm('Are you sure you want to delete this fabric purchase?')) return;
    await DataService.deleteFabric(id, currentUser);
    loadFabrics();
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
          <Scissors className="h-5 w-5 text-indigo-600" />
          Buy Fabric (Rolls & Meters)
        </h2>
      </div>

      {/* New Purchase Form */}
      <form onSubmit={handleSubmit} className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-5">
        <h3 className="text-sm font-black uppercase tracking-wider text-indigo-900 border-b pb-2">
          New Fabric Purchase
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
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-indigo-500 focus:outline-hidden"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Supplier / Mill / Market
            </label>
            <input
              type="text"
              placeholder="e.g. Surat Mills Corp"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-indigo-500 focus:outline-hidden"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
            Fabric Type
          </label>
          <select
            value={fabricType}
            onChange={(e) => setFabricType(e.target.value)}
            className="w-full rounded-xl border border-gray-300 p-3 text-sm font-medium focus:border-indigo-500 focus:outline-hidden bg-white"
          >
            {FABRIC_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Meters Purchased
            </label>
            <input
              type="number"
              step="any"
              placeholder="e.g. 250"
              value={meters}
              onChange={(e) => setMeters(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-bold text-gray-900 focus:border-indigo-500 focus:outline-hidden"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Price Per Meter (₹)
            </label>
            <input
              type="number"
              step="any"
              placeholder="e.g. 85"
              value={pricePerMeter}
              onChange={(e) => setPricePerMeter(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-bold text-gray-900 focus:border-indigo-500 focus:outline-hidden"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Transport Cost (₹)
            </label>
            <input
              type="number"
              step="any"
              placeholder="e.g. 500"
              value={transportCost}
              onChange={(e) => setTransportCost(e.target.value)}
              className="w-full rounded-xl border border-gray-300 p-3 text-sm font-bold text-gray-900 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>
        </div>

        {/* Auto Calculations Card */}
        <div className="rounded-2xl bg-indigo-50 p-4 border border-indigo-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-indigo-700 font-semibold">
              Fabric Cost: <span className="font-bold">{formatRupee(autoFabricTotal)}</span> ({numMeters}m × ₹{numPrice})
            </p>
            <p className="text-xs text-indigo-700 font-semibold">
              + Transport: <span className="font-bold">{formatRupee(numTransport)}</span>
            </p>
          </div>
          <div className="text-left md:text-right">
            <span className="text-xs text-indigo-600 font-bold uppercase">Total Cost (Auto)</span>
            <p className="text-2xl font-black text-indigo-900">{formatRupee(autoGrandTotal)}</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
            Bill Photo (Optional)
          </label>
          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-all">
              <Camera className="h-4 w-4 text-indigo-600" />
              <span>{billFile ? 'Change Photo' : 'Upload Bill Photo'}</span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
            {billFile && <span className="text-xs text-emerald-600 font-bold">✓ Photo attached</span>}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-indigo-600 py-4 text-sm font-bold text-white shadow-lg hover:bg-indigo-700 active:scale-98 transition-all flex items-center justify-center gap-2"
        >
          <Scissors className="h-5 w-5" />
          <span>{submitting ? 'Saving...' : 'Save Fabric Purchase'}</span>
        </button>
      </form>

      {/* Existing Fabric Purchases List */}
      <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200 space-y-4">
        <h3 className="text-base font-bold text-gray-900">Purchased Fabrics History</h3>
        <div className="space-y-3">
          {fabrics.map((item) => {
            const metersRemaining = item.meters - (item.meters_used || 0);
            const canModify = canUserModifyEntry(item.created_at, item.created_by, currentUser).allowed;
            return (
              <div
                key={item.id}
                className="flex flex-col md:flex-row md:items-center justify-between rounded-2xl bg-gray-50 p-4 border border-gray-100 gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-gray-900">{item.fabric_type}</span>
                    <span className="text-xs text-gray-500">from {item.supplier}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Purchased: {item.meters}m @ ₹{item.price_per_meter}/m • Total: {formatRupee(item.total_cost)}
                  </p>
                  <p className="text-[11px] font-bold text-indigo-700 mt-1">
                    Remaining in stock: {metersRemaining} meters ({item.meters_used || 0}m used in production)
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end md:self-auto">
                  <span className="text-xs text-gray-400">{formatDate(item.date)}</span>
                  {canModify && (
                    <button
                      onClick={() => handleDelete(item.id)}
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
