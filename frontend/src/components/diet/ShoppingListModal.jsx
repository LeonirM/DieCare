import React, { useState } from 'react';
import { X, ShoppingBag, CheckSquare, Square, Download } from 'lucide-react';
import { useShoppingList } from '../../hooks/useDietPlannerData';

const ShoppingListModal = ({ isOpen, onClose }) => {
  const { data: shoppingResponse, isLoading } = useShoppingList();
  const [checkedItems, setCheckedItems] = useState({});

  if (!isOpen) return null;

  const categories = shoppingResponse?.data?.shoppingList?.categories || {};

  const toggleCheck = (categoryKey, idx) => {
    const itemKey = `${categoryKey}_${idx}`;
    setCheckedItems((prev) => ({ ...prev, [itemKey]: !prev[itemKey] }));
  };

  const categoryTitles = [
    { key: 'vegetables', label: '🥦 Vegetables & Greens', color: 'bg-emerald-50 text-emerald-900 border-emerald-200' },
    { key: 'fruits', label: '🍎 Fruits (Low GI)', color: 'bg-rose-50 text-rose-900 border-rose-200' },
    { key: 'grains', label: '🌾 Grains & Millets', color: 'bg-amber-50 text-amber-900 border-amber-200' },
    { key: 'protein', label: '🍗 Protein & Legumes', color: 'bg-blue-50 text-blue-900 border-blue-200' },
    { key: 'dairy', label: '🥛 Low-Fat Dairy & Milks', color: 'bg-indigo-50 text-indigo-900 border-indigo-200' },
    { key: 'spices', label: '🌿 Spices & Herbs', color: 'bg-purple-50 text-purple-900 border-purple-200' },
    { key: 'other', label: '🛒 Other Essentials', color: 'bg-slate-50 text-slate-900 border-slate-200' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Weekly Grocery Shopping List</h2>
              <p className="text-xs text-slate-500">Auto-generated ingredients required for your 7-Day AI Diet</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-xs text-slate-400 animate-pulse">Loading shopping list...</div>
        ) : (
          <div className="space-y-6">
            {categoryTitles.map((cat) => {
              const items = categories[cat.key] || [];
              if (items.length === 0) return null;

              return (
                <div key={cat.key} className="space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                    {cat.label}
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {items.map((item, idx) => {
                      const itemKey = `${cat.key}_${idx}`;
                      const isChecked = !!checkedItems[itemKey];

                      return (
                        <div
                          key={idx}
                          onClick={() => toggleCheck(cat.key, idx)}
                          className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                            isChecked
                              ? 'bg-slate-50 text-slate-400 border-slate-200 line-through'
                              : 'bg-white text-slate-800 border-slate-200/80 hover:border-slate-300 shadow-2xs'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            {isChecked ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-300 shrink-0" />
                            )}
                            <span className="text-xs font-bold">{item.name}</span>
                          </div>
                          <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {item.quantity}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShoppingListModal;
