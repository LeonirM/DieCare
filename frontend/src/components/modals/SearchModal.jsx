import React, { useState } from 'react';
import { useGlobalSearch } from '../../hooks/useDashboardData';
import { X, Search, Activity, Utensils, Flame, Pill, Syringe, Scale, Calendar } from 'lucide-react';

const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const { data, isLoading } = useGlobalSearch(query);

  if (!isOpen) return null;

  const results = data?.data?.results || [];

  const getIcon = (type) => {
    switch (type) {
      case 'Blood Sugar': return <Activity className="w-4 h-4 text-blue-600" />;
      case 'Meal': return <Utensils className="w-4 h-4 text-amber-600" />;
      case 'Exercise': return <Flame className="w-4 h-4 text-orange-600" />;
      case 'Medicine': return <Pill className="w-4 h-4 text-purple-600" />;
      case 'Insulin': return <Syringe className="w-4 h-4 text-teal-600" />;
      default: return <Scale className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 backdrop-blur-xs pt-20 px-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search blood sugar, medicine, meals, exercise..."
            className="w-full bg-transparent text-sm font-medium text-slate-900 outline-none placeholder-slate-400"
          />
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results area */}
        <div className="mt-4 max-h-80 overflow-y-auto custom-scrollbar space-y-2">
          {query.trim().length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Type keywords like "Fasting", "Metformin", "Walk", "Lunch" to search health history.
            </div>
          ) : isLoading ? (
            <div className="py-8 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Searching health database...
            </div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 font-medium">
              No matching records found for "{query}".
            </div>
          ) : (
            results.map((item, idx) => (
              <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-blue-50/50 hover:border-blue-200 transition-all flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white border border-slate-200">
                    {getIcon(item.type)}
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">{item.type}</span>
                    <p className="text-xs font-bold text-slate-800 leading-tight">{item.title}</p>
                    <p className="text-[11px] text-slate-500">{item.subtitle}</p>
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
                  <Calendar className="w-3 h-3" />
                  {new Date(item.date).toLocaleDateString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
