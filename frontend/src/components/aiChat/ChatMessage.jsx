import React from 'react';
import { 
  Bot, 
  User, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Info, 
  Heart, 
  ArrowRight,
  Activity,
  Utensils,
  Pill,
  Syringe,
  Dumbbell,
  FileText
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MODULE_ROUTES = {
  'Blood Sugar': '/dashboard/blood-sugar',
  'Diet': '/dashboard/diet',
  'Medication': '/dashboard/medications',
  'Insulin': '/dashboard/insulin',
  'Exercise': '/dashboard/exercise',
  'Dashboard': '/dashboard',
  'Reports': '/dashboard/reports',
};

const MODULE_ICONS = {
  'Blood Sugar': Activity,
  'Diet': Utensils,
  'Medication': Pill,
  'Insulin': Syringe,
  'Exercise': Dumbbell,
  'Dashboard': Activity,
  'Reports': FileText,
};

const ChatMessage = ({ message }) => {
  const navigate = useNavigate();
  const isUser = message.sender === 'user';
  const structured = message.structuredResponse || {};
  const formattedTime = new Date(message.createdAt || Date.now()).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const getRiskBadge = (risk) => {
    switch (risk) {
      case 'Critical':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200 shrink-0">
            <ShieldAlert className="w-3.5 h-3.5" /> Critical Risk
          </span>
        );
      case 'High':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-800 border border-orange-200 shrink-0">
            <AlertTriangle className="w-3.5 h-3.5" /> High Risk
          </span>
        );
      case 'Moderate':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
            <AlertTriangle className="w-3.5 h-3.5" /> Moderate Risk
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" /> Normal / Low Risk
          </span>
        );
    }
  };

  if (isUser) {
    return (
      <div className="flex items-end justify-end gap-2.5 my-3 animate-fadeIn">
        <div className="flex flex-col items-end max-w-[85%] min-w-0">
          <div className="bg-blue-600 text-white rounded-2xl rounded-br-xs px-3.5 py-2.5 shadow-xs text-xs sm:text-sm font-medium leading-relaxed break-words">
            {message.text}
          </div>
          <span className="text-[9px] text-slate-400 mt-1 font-mono">{formattedTime}</span>
        </div>
        <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-2xs">
          <User className="w-3.5 h-3.5" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5 my-4 animate-fadeIn max-w-full">
      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-xs mt-0.5">
        <Bot className="w-4 h-4" />
      </div>

      <div className="flex flex-col flex-1 min-w-0 max-w-full space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-xs font-extrabold text-slate-900 tracking-tight truncate">DiaCare AI</span>
            <span className="bg-blue-50 text-blue-700 text-[9px] px-1.5 py-0.5 rounded font-bold border border-blue-100 shrink-0">
              Clinical AI
            </span>
          </div>
          <span className="text-[9px] text-slate-400 font-mono shrink-0">{formattedTime}</span>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-2xs text-slate-800 space-y-3 min-w-0 break-words">
          {/* Executive Summary Card */}
          {structured.summary && (
            <div className="bg-gradient-to-r from-blue-50/70 to-indigo-50/70 border border-blue-100 rounded-xl p-2.5 text-xs text-blue-950 font-medium flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="font-bold text-blue-900 block mb-0.5 text-[11px]">Health Summary</span>
                <span className="break-words">{structured.summary}</span>
              </div>
            </div>
          )}

          {/* Detailed Response Text */}
          <div className="text-xs sm:text-sm leading-relaxed text-slate-700 whitespace-pre-line font-sans break-words">
            {structured.answer || message.text}
          </div>

          {/* Actionable Recommendations */}
          {structured.recommendations && structured.recommendations.length > 0 && (
            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Recommendations:
              </p>
              <ul className="space-y-1 pl-1">
                {structured.recommendations.map((rec, idx) => (
                  <li key={idx} className="text-xs text-slate-700 flex items-start gap-2 break-words">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Risk Level & Motivational Callout */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            {structured.riskLevel && (
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-semibold text-slate-400">Risk:</span>
                {getRiskBadge(structured.riskLevel)}
              </div>
            )}

            {structured.motivationalMessage && (
              <div className="text-[10px] font-medium text-indigo-700 bg-indigo-50/60 border border-indigo-100 px-2.5 py-1 rounded-lg flex items-center gap-1 max-w-full">
                <Heart className="w-3 h-3 text-rose-500 fill-rose-500 shrink-0" />
                <span className="italic truncate">{structured.motivationalMessage}</span>
              </div>
            )}
          </div>

          {/* Related DiaCare Modules */}
          {structured.relatedModules && structured.relatedModules.length > 0 && (
            <div className="pt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold text-slate-400">Modules:</span>
              {structured.relatedModules.map((mod, idx) => {
                const route = MODULE_ROUTES[mod] || '/dashboard';
                const IconComp = MODULE_ICONS[mod] || Activity;
                return (
                  <button
                    key={idx}
                    onClick={() => navigate(route)}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 hover:border-blue-200 px-2 py-0.5 rounded-md transition-colors"
                  >
                    <IconComp className="w-3 h-3 text-slate-500" />
                    <span>{mod}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Medical Safety Disclaimer */}
          <div className="pt-2 border-t border-slate-100 flex items-start gap-1 text-[9px] text-slate-400 leading-snug">
            <Info className="w-3 h-3 shrink-0 mt-0.5" />
            <span>
              Generated using patient records for educational guidance. Consult a doctor before medical changes.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
