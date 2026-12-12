import React from 'react';
import { 
  Bot, 
  Sparkles, 
  X, 
  Minus, 
  RotateCcw, 
  Plus, 
  History, 
  Sidebar,
  Maximize2
} from 'lucide-react';

const FloatingChatHeader = ({
  onClose,
  onMinimize,
  onNewChat,
  onClearChat,
  onToggleHistory,
  onTogglePanel,
  isPanelOpen,
  isHistoryOpen,
}) => {
  return (
    <div className="h-16 bg-white border-b border-slate-200/90 px-4 flex items-center justify-between shrink-0 shadow-2xs">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold shadow-xs">
          <Bot className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-extrabold text-slate-900 leading-tight">DiaCare AI Assistant</h3>
            <span className="bg-emerald-50 text-emerald-700 text-[9px] px-1.5 py-0.5 rounded-full font-bold border border-emerald-200 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Online
            </span>
          </div>
          <p className="text-[10px] text-slate-500 truncate">Personal Diabetes Health Assistant</p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={onTogglePanel}
          className={`p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition-colors ${
            isPanelOpen ? 'bg-blue-50 text-blue-600' : ''
          }`}
          title="Toggle Patient Health Snapshot"
        >
          <Sidebar className="w-4 h-4" />
        </button>

        <button
          onClick={onToggleHistory}
          className={`p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition-colors ${
            isHistoryOpen ? 'bg-blue-50 text-blue-600' : ''
          }`}
          title="Chat History"
        >
          <History className="w-4 h-4" />
        </button>

        <button
          onClick={onNewChat}
          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition-colors"
          title="New Conversation"
        >
          <Plus className="w-4 h-4" />
        </button>

        <button
          onClick={onClearChat}
          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 transition-colors"
          title="Clear Current View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={onMinimize}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          title="Minimize Popup"
        >
          <Minus className="w-4 h-4" />
        </button>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          title="Close Popup"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default FloatingChatHeader;
