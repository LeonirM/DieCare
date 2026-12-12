import React, { useState } from 'react';
import {
  ShieldAlert,
  Apple,
  Droplets,
  Clock,
  ChevronDown,
  ChevronUp,
  Award,
  AlertOctagon,
  Sparkles,
} from 'lucide-react';

const CollapsibleClinicalGuidance = ({ recommendations = {} }) => {
  const [openSection, setOpenSection] = useState(null);

  const toggleSection = (key) => {
    setOpenSection(openSection === key ? null : key);
  };

  const sections = [
    {
      key: 'foodsToAvoid',
      title: 'Foods to Avoid (High Glycemic Index)',
      icon: <AlertOctagon className="w-4 h-4 text-rose-600" />,
      color: 'bg-rose-50 border-rose-200 text-rose-900',
      badge: 'Critical Rule',
      items: recommendations.foodsToAvoid || [
        'Refined white sugar & artificial syrups',
        'Deep fried snacks & processed maida products',
        'Sweetened sodas & packaged fruit juices',
        'High GI refined white rice without fiber',
      ],
    },
    {
      key: 'foodsToEatMore',
      title: 'Recommended Foods (Low GI & Fiber Rich)',
      icon: <Apple className="w-4 h-4 text-emerald-600" />,
      color: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      badge: 'Clinical Choice',
      items: recommendations.foodsToEatMore || [
        'Leafy green vegetables & broccoli',
        'Whole legumes, sprouted chana & lentils',
        'Chia seeds, flaxseeds & cinnamon powder',
        'Low fat cottage cheese (Paneer) & Tofu',
      ],
    },
    {
      key: 'hydrationTips',
      title: 'Hydration & Water Guidelines',
      icon: <Droplets className="w-4 h-4 text-blue-600" />,
      color: 'bg-blue-50 border-blue-200 text-blue-900',
      badge: 'Daily Hydration',
      items: recommendations.hydrationTips || [
        'Maintain at least 2.5 Liters of water daily',
        'Drink 1 glass of warm water 20 mins before major meals',
        'Incorporate unsweetened green tea or lemon water',
      ],
    },
    {
      key: 'mealTimingAdvice',
      title: 'Meal Timing & Circadian Rules',
      icon: <Clock className="w-4 h-4 text-amber-600" />,
      color: 'bg-amber-50 border-amber-200 text-amber-900',
      badge: 'Timing Rule',
      items: recommendations.mealTimingAdvice || [
        'Never skip breakfast to prevent mid-day glycemic spikes',
        'Eat dinner at least 2.5 hours before sleep time',
        'Space 6 small meals 2.5 to 3 hours apart',
      ],
    },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Endocrinologist Guidelines & Clinical Rules
            </h3>
            <p className="text-xs text-slate-500">
              Expand sections below for clinical nutritional guidelines.
            </p>
          </div>
        </div>
        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
          Collapsible Guidance
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sections.map((sec) => {
          const isOpen = openSection === sec.key;

          return (
            <div
              key={sec.key}
              className={`rounded-2xl border transition-all overflow-hidden ${sec.color}`}
            >
              <button
                type="button"
                onClick={() => toggleSection(sec.key)}
                className="w-full p-4 flex items-center justify-between text-left font-bold text-xs"
              >
                <div className="flex items-center gap-2.5">
                  {sec.icon}
                  <span>{sec.title}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-white/60 text-slate-700">
                    {sec.badge}
                  </span>
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-1 border-t border-black/5 animate-fadeIn space-y-2">
                  <ul className="space-y-1.5 text-xs font-medium">
                    {sec.items.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CollapsibleClinicalGuidance;
