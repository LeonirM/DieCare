import React, { useState } from 'react';
import { useLogWater } from '../../hooks/useDashboardData';
import { X, Droplets, Plus } from 'lucide-react';

const LogWaterModal = ({ isOpen, onClose }) => {
  const [amount, setAmount] = useState(250);
  const logWaterMutation = useLogWater();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || amount <= 0) return;
    try {
      await logWaterMutation.mutateAsync({ amount: Number(amount) });
      onClose();
    } catch (err) {}
  };

  const quickAmounts = [250, 500, 1000];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Log Water Intake</h3>
              <p className="text-xs text-slate-500">Track daily hydration progress (Goal: 2.5L)</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          {/* Quick Add Buttons */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
              Quick Add Presets
            </label>
            <div className="grid grid-cols-3 gap-3">
              {quickAmounts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setAmount(q)}
                  className={`py-2.5 px-3 rounded-xl border text-sm font-bold transition-all flex items-center justify-center gap-1 ${
                    amount === q
                      ? 'border-sky-500 bg-sky-50 text-sky-700 shadow-xs'
                      : 'border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  {q} ml
                </button>
              ))}
            </div>
          </div>

          {/* Custom Amount Entry */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Custom Amount (ml)
            </label>
            <div className="relative">
              <input
                type="number"
                step="50"
                min="50"
                max="5000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-lg font-bold text-slate-900 outline-none focus:border-sky-500"
              />
              <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400">ml</span>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={logWaterMutation.isPending}
              className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-md shadow-sky-500/20 disabled:opacity-70"
            >
              {logWaterMutation.isPending ? 'Logging...' : 'Add Hydration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogWaterModal;
