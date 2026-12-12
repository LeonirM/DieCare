import React, { useState } from 'react';
import { Target, Edit3, X, Save, Footprints, Zap, MapPin, Flame, Moon } from 'lucide-react';
import { smartwatchService } from '../../services/smartwatchService';
import toast from 'react-hot-toast';

const FitnessGoalsWidget = ({ goals, summary, onGoalsUpdated }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    stepsGoal: goals?.stepsGoal || 10000,
    activeMinutesGoal: goals?.activeMinutesGoal || 30,
    distanceGoal: goals?.distanceGoal || 5.0,
    caloriesGoal: goals?.caloriesGoal || 500,
    sleepGoal: goals?.sleepGoal || 8.0,
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await smartwatchService.updateGoals({
        stepsGoal: Number(form.stepsGoal),
        activeMinutesGoal: Number(form.activeMinutesGoal),
        distanceGoal: Number(form.distanceGoal),
        caloriesGoal: Number(form.caloriesGoal),
        sleepGoal: Number(form.sleepGoal),
      });
      toast.success('Fitness goals updated!');
      setModalOpen(false);
      if (onGoalsUpdated) onGoalsUpdated();
    } catch (err) {
      toast.error('Failed to update goals');
    } finally {
      setSaving(false);
    }
  };

  const goalItems = [
    {
      label: 'Daily Steps',
      icon: Footprints,
      color: 'bg-blue-600',
      bgColor: 'bg-blue-50 text-blue-600',
      curr: summary?.steps?.value || 0,
      target: goals?.stepsGoal || 10000,
      unit: 'steps',
    },
    {
      label: 'Active Minutes',
      icon: Zap,
      color: 'bg-indigo-600',
      bgColor: 'bg-indigo-50 text-indigo-600',
      curr: summary?.activeMinutes?.value || 0,
      target: goals?.activeMinutesGoal || 30,
      unit: 'mins',
    },
    {
      label: 'Daily Distance',
      icon: MapPin,
      color: 'bg-emerald-600',
      bgColor: 'bg-emerald-50 text-emerald-600',
      curr: summary?.distance?.value || 0,
      target: goals?.distanceGoal || 5.0,
      unit: 'km',
    },
    {
      label: 'Calories Burned',
      icon: Flame,
      color: 'bg-amber-500',
      bgColor: 'bg-amber-50 text-amber-600',
      curr: summary?.calories?.value || 0,
      target: goals?.caloriesGoal || 500,
      unit: 'kcal',
    },
    {
      label: 'Sleep Duration',
      icon: Moon,
      color: 'bg-purple-600',
      bgColor: 'bg-purple-50 text-purple-600',
      curr: summary?.sleep?.value || 0,
      target: goals?.sleepGoal || 8.0,
      unit: 'hrs',
    },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Daily Fitness Goals</h3>
            <p className="text-xs text-slate-500 font-medium">Personal target completion progress</p>
          </div>
        </div>

        <button
          onClick={() => {
            setForm({
              stepsGoal: goals?.stepsGoal || 10000,
              activeMinutesGoal: goals?.activeMinutesGoal || 30,
              distanceGoal: goals?.distanceGoal || 5.0,
              caloriesGoal: goals?.caloriesGoal || 500,
              sleepGoal: goals?.sleepGoal || 8.0,
            });
            setModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition-all"
        >
          <Edit3 className="w-3.5 h-3.5" /> Edit Goals
        </button>
      </div>

      <div className="space-y-4">
        {goalItems.map((item) => {
          const Icon = item.icon;
          const pct = Math.min(100, Math.round((item.curr / item.target) * 100));

          return (
            <div key={item.label} className="space-y-2 p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`p-1.5 rounded-xl ${item.bgColor}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">{item.label}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <span className="text-slate-900">{item.curr}</span>
                  <span className="text-slate-400">/ {item.target} {item.unit}</span>
                  <span className="ml-2 font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md text-[11px]">
                    {pct}%
                  </span>
                </div>
              </div>

              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                <div
                  className={`h-full ${item.color} rounded-full transition-all duration-500 shadow-xs`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Goals Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-5 animate-fadeIn"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-slate-900 text-base">Configure Fitness Goals</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Daily Steps Target</label>
                <input
                  type="number"
                  value={form.stepsGoal}
                  onChange={(e) => setForm({ ...form, stepsGoal: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Daily Active Minutes Target</label>
                <input
                  type="number"
                  value={form.activeMinutesGoal}
                  onChange={(e) => setForm({ ...form, activeMinutesGoal: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Daily Distance Target (km)</label>
                <input
                  type="number"
                  step="0.5"
                  value={form.distanceGoal}
                  onChange={(e) => setForm({ ...form, distanceGoal: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Daily Calories Burned Target (kcal)</label>
                <input
                  type="number"
                  value={form.caloriesGoal}
                  onChange={(e) => setForm({ ...form, caloriesGoal: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Daily Sleep Duration Target (hours)</label>
                <input
                  type="number"
                  step="0.5"
                  value={form.sleepGoal}
                  onChange={(e) => setForm({ ...form, sleepGoal: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Goals'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default FitnessGoalsWidget;
