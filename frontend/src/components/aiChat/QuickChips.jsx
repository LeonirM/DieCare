import React from 'react';
import { Sparkles, Activity, Utensils, HeartPulse, Pill, Dumbbell, TrendingDown, HelpCircle } from 'lucide-react';

const SUGGESTIONS = [
  { text: 'Can I eat mango?', icon: Utensils, category: 'Food Analyzer' },
  { text: "Suggest today's dinner", icon: Utensils, category: 'Diet' },
  { text: 'How is my health today?', icon: HeartPulse, category: 'Health Summary' },
  { text: 'Analyze my blood sugar', icon: Activity, category: 'Blood Sugar' },
  { text: "Show today's health summary", icon: Sparkles, category: 'Summary' },
  { text: 'How can I reduce HbA1c?', icon: TrendingDown, category: 'Analytics' },
  { text: 'Am I following my diet properly?', icon: Utensils, category: 'Adherence' },
  { text: 'Why is my fasting sugar high?', icon: HelpCircle, category: 'Education' },
  { text: "Suggest today's exercise", icon: Dumbbell, category: 'Exercise' },
  { text: 'Summarize my health this week', icon: Sparkles, category: 'Weekly Report' },
  { text: 'Analyze my medication adherence', icon: Pill, category: 'Medication' },
  { text: 'Show my recent improvements', icon: HeartPulse, category: 'Progress' },
];

const QuickChips = ({ onSelectChip }) => {
  return (
    <div className="w-full space-y-2">
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
        <span>Quick Health Suggestions & Questions</span>
      </div>
      <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1 custom-scrollbar">
        {SUGGESTIONS.map((chip, idx) => {
          const Icon = chip.icon;
          return (
            <button
              key={idx}
              onClick={() => onSelectChip(chip.text)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-xs font-medium text-slate-700 hover:text-blue-700 shadow-2xs transition-all duration-200 group active:scale-95"
            >
              <Icon className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
              <span>{chip.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickChips;
