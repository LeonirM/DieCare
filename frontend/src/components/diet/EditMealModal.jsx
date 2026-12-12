import React, { useState, useEffect } from 'react';
import { X, Save, Edit3 } from 'lucide-react';
import { useEditMeal } from '../../hooks/useDietPlannerData';

const EditMealModal = ({ isOpen, onClose, dateStr, mealType, currentMeal }) => {
  const editMealMutation = useEditMeal();

  const [formData, setFormData] = useState({
    mealName: '',
    servingSize: '1 Serving',
    calories: 250,
    protein: 15,
    carbohydrates: 30,
    fat: 8,
    fiber: 5,
    estimatedGlycemicImpact: 'Low',
    preparationTime: '15 Mins',
    reason: 'Manual patient customization',
  });

  useEffect(() => {
    if (currentMeal) {
      setFormData({
        mealName: currentMeal.mealName || '',
        servingSize: currentMeal.servingSize || '1 Serving',
        calories: currentMeal.calories || 250,
        protein: currentMeal.protein || 15,
        carbohydrates: currentMeal.carbohydrates || 30,
        fat: currentMeal.fat || 8,
        fiber: currentMeal.fiber || 5,
        estimatedGlycemicImpact: currentMeal.estimatedGlycemicImpact || 'Low',
        preparationTime: currentMeal.preparationTime || '15 Mins',
        reason: 'Manual patient customization',
      });
    }
  }, [currentMeal]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await editMealMutation.mutateAsync({
      date: dateStr,
      mealType,
      customMeal: formData,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-600">
              <Edit3 className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Edit Meal Details</h3>
              <p className="text-xs text-slate-500 capitalize">{mealType} - {dateStr}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Meal Name</label>
            <input
              type="text"
              required
              value={formData.mealName}
              onChange={(e) => setFormData({ ...formData, mealName: e.target.value })}
              placeholder="e.g. Vegetable Upma with Mint Chutney"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Serving Size</label>
              <input
                type="text"
                value={formData.servingSize}
                onChange={(e) => setFormData({ ...formData, servingSize: e.target.value })}
                placeholder="1 Bowl (150g)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Preparation Time</label>
              <input
                type="text"
                value={formData.preparationTime}
                onChange={(e) => setFormData({ ...formData, preparationTime: e.target.value })}
                placeholder="15 Mins"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Macros Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Calories</label>
              <input
                type="number"
                value={formData.calories}
                onChange={(e) => setFormData({ ...formData, calories: parseInt(e.target.value, 10) || 0 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold text-center"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Protein (g)</label>
              <input
                type="number"
                value={formData.protein}
                onChange={(e) => setFormData({ ...formData, protein: parseInt(e.target.value, 10) || 0 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold text-center"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Carbs (g)</label>
              <input
                type="number"
                value={formData.carbohydrates}
                onChange={(e) => setFormData({ ...formData, carbohydrates: parseInt(e.target.value, 10) || 0 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold text-center"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Fat (g)</label>
              <input
                type="number"
                value={formData.fat}
                onChange={(e) => setFormData({ ...formData, fat: parseInt(e.target.value, 10) || 0 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold text-center"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Fiber (g)</label>
              <input
                type="number"
                value={formData.fiber}
                onChange={(e) => setFormData({ ...formData, fiber: parseInt(e.target.value, 10) || 0 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold text-center"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Glycemic Impact</label>
            <select
              value={formData.estimatedGlycemicImpact}
              onChange={(e) => setFormData({ ...formData, estimatedGlycemicImpact: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
            >
              <option value="Low">Low Glycemic Index</option>
              <option value="Medium">Medium Glycemic Index</option>
              <option value="High">High Glycemic Index</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={editMealMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-md hover:bg-emerald-700 flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {editMealMutation.isPending ? 'Saving...' : 'Save Custom Meal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditMealModal;
