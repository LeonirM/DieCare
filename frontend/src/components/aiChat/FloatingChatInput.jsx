import React, { useState, useRef, useEffect } from 'react';
import { Send, Square, Mic } from 'lucide-react';
import toast from 'react-hot-toast';

const FloatingChatInput = ({ onSendMessage, isLoading, onStopGenerating }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!text.trim() || isLoading) return;
    onSendMessage(text.trim());
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Auto-expand textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  const handleVoiceClick = () => {
    toast('Voice input feature coming soon!', { icon: '🎙️' });
  };

  return (
    <div className="p-3 bg-white border-t border-slate-200/90 space-y-1.5 shrink-0">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything about your diabetes..."
          rows={1}
          className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-3.5 pr-20 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none placeholder:text-slate-400 max-h-28 custom-scrollbar"
        />

        <div className="absolute right-2 flex items-center gap-1">
          <button
            type="button"
            onClick={handleVoiceClick}
            className="p-1.5 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors"
            title="Voice Input (Coming Soon)"
          >
            <Mic className="w-4 h-4" />
          </button>

          {isLoading ? (
            <button
              type="button"
              onClick={onStopGenerating}
              className="p-1.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-2xs"
              title="Stop Generating"
            >
              <Square className="w-3.5 h-3.5 fill-white" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!text.trim()}
              className="p-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white disabled:opacity-40 transition-all shadow-2xs"
              title="Send Message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </form>

      <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono px-1">
        <span>Enter to send • Shift+Enter for new line</span>
        <span>DiaCare AI Clinical Engine</span>
      </div>
    </div>
  );
};

export default FloatingChatInput;
