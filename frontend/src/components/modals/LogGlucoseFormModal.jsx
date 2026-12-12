import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateBloodSugar, useUpdateBloodSugar } from '../../hooks/useBloodSugarData';
import { classifyGlucoseReading } from '../../utils/bloodSugarClassifier';
import { X, Activity, Sparkles, AlertTriangle, ShieldCheck, HeartPulse, Clock } from 'lucide-react';

const schema = z.object({
  readingValue: z.coerce.number().min(20, 'Reading must be at least 20 mg/dL').max(600, 'Reading cannot exceed 600 mg/dL'),
  readingType: z.enum([
    'Fasting',
    'Before Breakfast',
    'After Breakfast',
    'Before Lunch',
    'After Lunch',
    'Before Dinner',
    'After Dinner',
    'Bedtime',
    'Random',
  ]),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  notes: z.string().optional(),
  device: z.string().optional(),
  location: z.string().optional(),
});

const LogGlucoseFormModal = ({ isOpen, onClose, initialData = null }) => {
  const createMutation = useCreateBloodSugar();
  const updateMutation = useUpdateBloodSugar();

  const isEditing = !!initialData;

  const todayStr = new Date().toISOString().split('T')[0];
  const timeStr = new Date().toTimeString().slice(0, 5);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      readingValue: 110,
      readingType: 'Fasting',
      date: todayStr,
      time: timeStr,
      notes: '',
      device: 'Accu-Chek',
      location: 'Fingerstick',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        readingValue: initialData.readingValue || 110,
        readingType: initialData.readingType || 'Fasting',
        date: initialData.date || todayStr,
        time: initialData.time || timeStr,
        notes: initialData.notes || '',
        device: initialData.device || 'Accu-Chek',
        location: initialData.location || 'Fingerstick',
      });
    } else {
      reset({
        readingValue: 110,
        readingType: 'Fasting',
        date: todayStr,
        time: timeStr,
        notes: '',
        device: 'Accu-Chek',
        location: 'Fingerstick',
      });
    }
  }, [initialData, isOpen, reset, todayStr, timeStr]);

  const watchedValue = watch('readingValue');
  const liveClassification = classifyGlucoseReading(watchedValue);

  if (!isOpen) return null;

  const onSubmit = async (formData) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync({ id: initialData._id, ...formData });
      } else {
        await createMutation.mutateAsync(formData);
      }
      reset();
      onClose();
    } catch (err) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 animate-fadeIn my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-sm">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {isEditing ? 'Edit Glucose Reading' : 'Log Blood Sugar Reading'}
              </h3>
              <p className="text-xs text-slate-500">Record reading value with clinical context</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          {/* Live Preview Banner */}
          <div className={`p-4 rounded-2xl border transition-all ${liveClassification.color}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider">Live Status Preview</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${liveClassification.badgeColor}`}>
                {liveClassification.status}
              </span>
            </div>
            <p className="text-2xl font-black mt-1">
              {watchedValue || '--'} <span className="text-xs font-semibold">mg/dL</span>
            </p>
            <p className="text-xs font-medium mt-1 leading-relaxed opacity-90">
              {liveClassification.recommendation}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Reading Value */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Reading Value (mg/dL) *
              </label>
              <input
                type="number"
                {...register('readingValue')}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-base font-bold text-slate-900 outline-none focus:border-blue-500"
              />
              {errors.readingValue && <p className="text-rose-500 text-xs mt-1">{errors.readingValue.message}</p>}
            </div>

            {/* Reading Type */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Reading Type *
              </label>
              <select
                {...register('readingType')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 outline-none bg-white focus:border-blue-500"
              >
                <option value="Fasting">Fasting</option>
                <option value="Before Breakfast">Before Breakfast</option>
                <option value="After Breakfast">After Breakfast</option>
                <option value="Before Lunch">Before Lunch</option>
                <option value="After Lunch">After Lunch</option>
                <option value="Before Dinner">Before Dinner</option>
                <option value="After Dinner">After Dinner</option>
                <option value="Bedtime">Bedtime</option>
                <option value="Random">Random</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Date */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Date *
              </label>
              <input
                type="date"
                max={todayStr}
                {...register('date')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 outline-none focus:border-blue-500"
              />
              {errors.date && <p className="text-rose-500 text-xs mt-1">{errors.date.message}</p>}
            </div>

            {/* Time Selection */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-600" /> Time *
              </label>
              <input
                type="time"
                {...register('time')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 outline-none focus:border-blue-500 bg-white"
              />
              {errors.time && <p className="text-rose-500 text-xs mt-1">{errors.time.message}</p>}
            </div>
          </div>

          {/* Device Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Measurement Device
            </label>
            <select
              {...register('device')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none bg-white focus:border-blue-500"
            >
              <option value="Accu-Chek">Accu-Chek</option>
              <option value="Freestyle Libre">Freestyle Libre (CGM)</option>
              <option value="OneTouch">OneTouch Select</option>
              <option value="Contour Next">Contour Next</option>
              <option value="Manual">Manual Entry</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Notes & Symptoms (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Felt lightheaded after 30m jogging"
              {...register('notes')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md shadow-blue-500/20 disabled:opacity-70"
            >
              {createMutation.isPending || updateMutation.isPending
                ? 'Saving Reading...'
                : isEditing
                ? 'Update Reading'
                : 'Save Glucose Log'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogGlucoseFormModal;
