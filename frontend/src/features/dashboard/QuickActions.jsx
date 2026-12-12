import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Activity, 
  Pill, 
  Syringe, 
  Utensils, 
  Droplets, 
  CheckCircle2 
} from 'lucide-react';

const QuickActions = ({ onOpenWater }) => {
  const navigate = useNavigate();

  const actions = [
    {
      id: 'sugar',
      label: 'Blood Sugar',
      icon: Activity,
      color: 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-600 hover:text-white',
      onClick: () => navigate('/dashboard/blood-sugar'),
    },
    {
      id: 'meds',
      label: 'Medication',
      icon: Pill,
      color: 'bg-purple-50 text-purple-600 border-purple-100 hover:bg-purple-600 hover:text-white',
      onClick: () => navigate('/dashboard/medications'),
    },
    {
      id: 'insulin',
      label: 'Insulin',
      icon: Syringe,
      color: 'bg-teal-50 text-teal-600 border-teal-100 hover:bg-teal-600 hover:text-white',
      onClick: () => navigate('/dashboard/insulin'),
    },
    {
      id: 'meal',
      label: 'Diet & Meals',
      icon: Utensils,
      color: 'bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-600 hover:text-white',
      onClick: () => navigate('/dashboard/diet'),
    },
    {
      id: 'water',
      label: 'Drink Water',
      icon: Droplets,
      color: 'bg-sky-50 text-sky-600 border-sky-100 hover:bg-sky-600 hover:text-white',
      onClick: onOpenWater,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-400">
          Quick Patient Actions
        </h3>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              onClick={act.onClick}
              className={`p-4 rounded-2xl border text-left font-bold text-xs transition-all flex flex-col items-start justify-between gap-3 shadow-xs group ${act.color}`}
            >
              <div className="p-2 rounded-xl bg-white/80 group-hover:bg-white/20 transition-colors">
                <Icon className="w-5 h-5" />
              </div>
              <span className="leading-tight">{act.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;
