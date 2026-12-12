import React, { useState, useEffect } from 'react';
import { X, Sparkles, Check, Dumbbell, ShieldAlert, HeartPulse } from 'lucide-react';
import { useSaveExerciseQuestionnaire } from '../../hooks/useExerciseData';

const EXERCISE_TYPES = [
  'Walking',
  'Yoga',
  'Stretching',
  'Cycling',
  'Strength Training',
  'Resistance Band',
  'Bodyweight Exercises',
];

const ExerciseQuestionnaireModal = ({ isOpen, onClose, initialData }) => {
  const saveMutation = useSaveExerciseQuestionnaire();

  const [formData, setFormData] = useState({
    hasExercisedBefore: true,
    fitnessLevel: 'Beginner',
    preferredLocation: 'Home',
    preferredTime: 'Morning',
    availableTimeMins: 30,
    preferredTypes: ['Walking', 'Stretching', 'Yoga'],
    kneePain: false,
    backPain: false,
    jointPain: false,
    doctorRestrictions: '',
    weeklyRestDay: 'Sunday',
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        hasExercisedBefore: initialData.hasExercisedBefore ?? true,
        fitnessLevel: initialData.fitnessLevel || 'Beginner',
        preferredLocation: initialData.preferredLocation || 'Home',
        preferredTime: initialData.preferredTime || 'Morning',
        availableTimeMins: initialData.availableTimeMins || 30,
        preferredTypes: initialData.preferredTypes?.length > 0 ? initialData.preferredTypes : ['Walking', 'Stretching'],
        kneePain: !!initialData.kneePain,
        backPain: !!initialData.backPain,
        jointPain: !!initialData.jointPain,
        doctorRestrictions: initialData.doctorRestrictions || '',
        weeklyRestDay: initialData.weeklyRestDay || 'Sunday',
      });
    }
  }, [initialData]);

  if (!isOpen) return null;

  const toggleType = (type) => {
    setFormData((prev) => {
      const exists = prev.preferredTypes.includes(type);
      if (exists) {
        return { ...prev, preferredTypes: prev.preferredTypes.filter((t) => t !== type) };
      } else {
        return { ...prev, preferredTypes: [...prev.preferredTypes, type] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await saveMutation.mutateAsync(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto animate-fadeIn">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={onClose} />

      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 my-8">
          {/* Top Header */}
          <div className="p-6 bg-slate-900 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-blue-500/20 border border-blue-400/30 text-blue-300">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-black uppercase text-blue-400 tracking-wider">Clinical Fitness Assessment</span>
                  <h2 className="text-xl font-extrabold text-white">Exercise Preferences & Physical Limits</h2>
                </div>
              </div>

              <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-slate-800">
            {/* 1. Prior Exercise & Fitness Level */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-500 tracking-wider block mb-1.5">
                  Have you exercised before?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[true, false].map((val) => (
                    <button
                      type="button"
                      key={String(val)}
                      onClick={() => setFormData({ ...formData, hasExercisedBefore: val })}
                      className={`py-2.5 px-3 rounded-2xl text-xs font-bold border transition-all ${
                        formData.hasExercisedBefore === val
                          ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {val ? 'Yes, I Have' : 'No, Beginner'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-500 tracking-wider block mb-1.5">
                  Current Fitness Level
                </label>
                <select
                  value={formData.fitnessLevel}
                  onChange={(e) => setFormData({ ...formData, fitnessLevel: e.target.value })}
                  className="w-full py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Beginner">Beginner (Light movement)</option>
                  <option value="Intermediate">Intermediate (Regular walks/workouts)</option>
                  <option value="Advanced">Advanced (High active capacity)</option>
                </select>
              </div>
            </div>

            {/* 2. Preferred Location & Time */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-500 tracking-wider block mb-1.5">
                  Exercise Location
                </label>
                <select
                  value={formData.preferredLocation}
                  onChange={(e) => setFormData({ ...formData, preferredLocation: e.target.value })}
                  className="w-full py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Home">Home Workout</option>
                  <option value="Gym">Gym Facility</option>
                  <option value="Outdoor">Outdoor / Park</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-500 tracking-wider block mb-1.5">
                  Preferred Time of Day
                </label>
                <select
                  value={formData.preferredTime}
                  onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                  className="w-full py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Morning">Morning (Pre-Breakfast)</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening (Post-Dinner)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-500 tracking-wider block mb-1.5">
                  Daily Available Time
                </label>
                <select
                  value={formData.availableTimeMins}
                  onChange={(e) => setFormData({ ...formData, availableTimeMins: Number(e.target.value) })}
                  className="w-full py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={15}>15 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={45}>45 Minutes</option>
                  <option value={60}>60 Minutes</option>
                </select>
              </div>
            </div>

            {/* 3. Preferred Exercise Types (Pills Selection) */}
            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase text-slate-500 tracking-wider block">
                Preferred Exercise Types
              </label>
              <div className="flex flex-wrap gap-2">
                {EXERCISE_TYPES.map((type) => {
                  const isSelected = formData.preferredTypes.includes(type);
                  return (
                    <button
                      type="button"
                      key={type}
                      onClick={() => toggleType(type)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />} {type}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Physical Pain & Joint Restrictions */}
            <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200/70 space-y-3">
              <span className="text-xs font-extrabold uppercase text-rose-800 tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-600" /> Joint Pain & Orthopedic Screening
              </span>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { key: 'kneePain', label: 'Knee Pain' },
                  { key: 'backPain', label: 'Back Pain' },
                  { key: 'jointPain', label: 'Joint Pain' },
                ].map((item) => (
                  <label key={item.key} className="flex items-center gap-2 cursor-pointer bg-white p-2.5 rounded-xl border border-rose-200">
                    <input
                      type="checkbox"
                      checked={formData[item.key]}
                      onChange={(e) => setFormData({ ...formData, [item.key]: e.target.checked })}
                      className="rounded border-rose-300 text-rose-600 focus:ring-rose-500"
                    />
                    <span className="text-xs font-bold text-slate-800">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* 5. Doctor Restrictions & Rest Day */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-500 tracking-wider block mb-1.5">
                  Doctor / Medical Restrictions
                </label>
                <input
                  type="text"
                  placeholder="e.g., Avoid heavy lifting, knee strain..."
                  value={formData.doctorRestrictions}
                  onChange={(e) => setFormData({ ...formData, doctorRestrictions: e.target.value })}
                  className="w-full py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-500 tracking-wider block mb-1.5">
                  Weekly Rest Day
                </label>
                <select
                  value={formData.weeklyRestDay}
                  onChange={(e) => setFormData({ ...formData, weeklyRestDay: e.target.value })}
                  className="w-full py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-2xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="px-5 py-2.5 rounded-2xl bg-blue-600 text-white text-xs font-bold shadow-xs hover:bg-blue-700 transition-all flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                {saveMutation.isPending ? 'Saving...' : 'Save & Update Plan'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ExerciseQuestionnaireModal;
