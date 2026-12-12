import React from 'react';
import { Sparkles, HelpCircle, Utensils, Activity, TrendingDown, Lightbulb, FileText } from 'lucide-react';

const WELCOME_CHIPS = [
  'How is my health today?',
  'Analyze my blood sugar',
  "Suggest today's dinner",
  'Why is my fasting sugar high?',
  'Show my weekly summary',
  'Can I eat mango?',
  'What should I improve?',
];

const FOLLOWUP_CHIPS = [
  'Explain More',
  'Show Blood Sugar Trend',
  'Suggest Meal',
  'Improve Diet',
  'Weekly Summary',
  'Analyze Reports',
];

const FloatingChips = ({ isWelcome = false, onSelectChip }) => {
  const chips = isWelcome ? WELCOME_CHIPS : FOLLOWUP_CHIPS;

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
        <Sparkles className="w-3 h-3 text-blue-600 animate-pulse" />
        <span>{isWelcome ? 'Quick Health Questions' : 'Suggested Follow-ups'}</span>
      </div>
      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto custom-scrollbar">
        {chips.map((chipText, idx) => (
          <button
            key={idx}
            onClick={() => onSelectChip(chipText)}
            className="px-2.5 py-1 rounded-full bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-[11px] font-semibold text-slate-700 hover:text-blue-700 shadow-2xs transition-all active:scale-95 text-left"
          >
            {chipText}
          </button>
        ))}
      </div>
    </div>
  );
};

export default FloatingChips;
