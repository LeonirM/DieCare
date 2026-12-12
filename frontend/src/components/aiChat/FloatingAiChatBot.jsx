import React, { useState, useEffect, useRef } from 'react';
import FloatingChatHeader from './FloatingChatHeader';
import FloatingRelatedPanel from './FloatingRelatedPanel';
import FloatingHistoryDrawer from './FloatingHistoryDrawer';
import FloatingChatInput from './FloatingChatInput';
import FloatingChips from './FloatingChips';
import ChatMessage from './ChatMessage';
import { 
  sendChatMessageApi, 
  getChatHistoryApi, 
  getChatDetailsApi, 
  deleteChatApi, 
  renameChatApi,
  getPatientSnapshotApi 
} from '../../services/ai.service';
import { 
  Bot, 
  Sparkles, 
  ArrowDown, 
  MessageSquare, 
  Zap,
  CheckCircle2,
  X,
  Maximize2
} from 'lucide-react';
import toast from 'react-hot-toast';

const FloatingAiChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [patientContext, setPatientContext] = useState(null);
  const [isFetchingContext, setIsFetchingContext] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  // Fetch History & Patient Context on Mount
  useEffect(() => {
    fetchHistory();
    fetchPatientContext();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await getChatHistoryApi();
      if (res.success && res.data?.chats) {
        setChats(res.data.chats);
        if (res.data.chats.length > 0 && !activeChatId) {
          loadChatDetails(res.data.chats[0]._id);
        }
      }
    } catch (err) {
      console.warn('Failed to load chat history:', err.message);
    }
  };

  const fetchPatientContext = async () => {
    try {
      setIsFetchingContext(true);
      const res = await getPatientSnapshotApi();
      if (res.success && res.data?.context) {
        setPatientContext(res.data.context);
      }
    } catch (err) {
      console.warn('Failed to load patient snapshot:', err.message);
    } finally {
      setIsFetchingContext(false);
    }
  };

  const loadChatDetails = async (chatId) => {
    try {
      setActiveChatId(chatId);
      const res = await getChatDetailsApi(chatId);
      if (res.success && res.data?.messages) {
        setMessages(res.data.messages);
      }
    } catch (err) {
      toast.error('Failed to load conversation');
    }
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
  };

  const handleDeleteChat = async (chatId) => {
    try {
      await deleteChatApi(chatId);
      toast.success('Conversation deleted');
      const updated = chats.filter((c) => c._id !== chatId);
      setChats(updated);
      if (activeChatId === chatId) {
        if (updated.length > 0) {
          loadChatDetails(updated[0]._id);
        } else {
          handleNewChat();
        }
      }
    } catch (err) {
      toast.error('Failed to delete conversation');
    }
  };

  const handleRenameChat = async (chatId, title) => {
    try {
      const res = await renameChatApi(chatId, title);
      if (res.success) {
        toast.success('Conversation renamed');
        setChats((prev) => prev.map((c) => (c._id === chatId ? { ...c, title } : c)));
      }
    } catch (err) {
      toast.error('Failed to rename conversation');
    }
  };

  const handleSendMessage = async (textToSend) => {
    if (!textToSend || !textToSend.trim() || isLoading) return;

    const tempUserMsg = {
      _id: 'temp-' + Date.now(),
      sender: 'user',
      text: textToSend.trim(),
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    setIsLoading(true);
    scrollToBottom();

    try {
      const res = await sendChatMessageApi(activeChatId, textToSend.trim());
      if (res.success && res.data) {
        const { chat, assistantMessage } = res.data;

        if (!activeChatId && chat) {
          setActiveChatId(chat._id);
          setChats((prev) => [chat, ...prev.filter((c) => c._id !== chat._id)]);
        } else if (chat) {
          setChats((prev) => [chat, ...prev.filter((c) => c._id !== chat._id)]);
        }

        setMessages((prev) => [...prev.filter((m) => !m._id.startsWith('temp-')), tempUserMsg, assistantMessage]);
      }
    } catch (err) {
      toast.error('Failed to generate AI response. Please try again.');
      setMessages((prev) => prev.filter((m) => m._id !== tempUserMsg._id));
    } finally {
      setIsLoading(false);
      scrollToBottom();
      fetchPatientContext(); // Refresh snapshot after response
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    setShowScrollBottom(scrollHeight - scrollTop - clientHeight > 120);
  };

  const toggleOpen = () => {
    if (!isOpen) {
      setIsOpen(true);
      setIsMinimized(false);
      setUnreadCount(0);
      scrollToBottom();
    } else {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Floating Action Button (Always Visible) */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 group">
        {/* Tooltip */}
        {!isOpen && (
          <div className="hidden sm:block bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            Ask DiaCare AI Assistant ✨
          </div>
        )}

        <button
          onClick={toggleOpen}
          className="relative w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white shadow-2xl flex items-center justify-center transition-all duration-300 ring-4 ring-blue-500/20 group-hover:scale-105"
          aria-label="Ask DiaCare AI"
        >
          <Bot className="w-7 h-7 animate-pulse" />

          {/* Unread Badge */}
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Minimized Mini Floating Bar */}
      {isOpen && isMinimized && (
        <div className="fixed bottom-24 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-3 animate-fadeIn border border-slate-800">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setIsMinimized(false)}>
            <Bot className="w-4 h-4 text-blue-400 animate-pulse" />
            <span className="text-xs font-bold">DiaCare AI Assistant</span>
          </div>
          <button
            onClick={() => setIsMinimized(false)}
            className="p-1 hover:bg-slate-800 rounded-lg text-slate-300"
            title="Restore Window"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-slate-800 rounded-lg text-slate-400"
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Chat Popup Window */}
      {isOpen && !isMinimized && (
        <div
          className={`
            fixed z-50 bg-white shadow-2xl border border-slate-200/90 flex flex-col overflow-hidden transition-all duration-300 animate-scaleUp
            bottom-0 right-0 w-full h-full rounded-none
            sm:bottom-20 sm:right-6 sm:rounded-3xl sm:h-[600px] sm:max-h-[calc(100vh-5.5rem)]
            ${isPanelOpen ? 'sm:w-[680px] sm:max-w-[calc(100vw-3rem)]' : 'sm:w-[400px] sm:max-w-[calc(100vw-3rem)]'}
          `}
        >
          {/* Header */}
          <FloatingChatHeader
            onClose={() => setIsOpen(false)}
            onMinimize={() => setIsMinimized(true)}
            onNewChat={handleNewChat}
            onClearChat={() => setMessages([])}
            onToggleHistory={() => {
              setIsHistoryOpen(!isHistoryOpen);
              setIsPanelOpen(false);
            }}
            onTogglePanel={() => {
              setIsPanelOpen(!isPanelOpen);
              setIsHistoryOpen(false);
            }}
            isPanelOpen={isPanelOpen}
            isHistoryOpen={isHistoryOpen}
          />

          {/* Main Body Area: Left Chat Window + Right Collapsible Panel */}
          <div className="flex-1 flex min-h-0 relative bg-slate-50/50">
            {/* Slide-over History Drawer */}
            <FloatingHistoryDrawer
              isOpen={isHistoryOpen}
              onClose={() => setIsHistoryOpen(false)}
              chats={chats}
              activeChatId={activeChatId}
              onSelectChat={loadChatDetails}
              onNewChat={handleNewChat}
              onDeleteChat={handleDeleteChat}
              onRenameChat={handleRenameChat}
            />

            {/* Scrollable Conversation Container */}
            <div
              ref={chatContainerRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3 custom-scrollbar min-w-0"
            >
              {messages.length === 0 ? (
                /* Welcome Screen */
                <div className="py-4 px-2 space-y-4 animate-fadeIn text-center">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-md">
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="text-base font-extrabold text-slate-900 tracking-tight">
                      Hello, I'm your DiaCare AI Assistant 👋
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-xs mx-auto">
                      I can help you understand your health data, answer diabetes-related questions, explain your reports, analyze your blood sugar trends, suggest meals, and provide personalized health guidance based on your existing health records.
                    </p>
                  </div>

                  <div className="p-3 bg-white rounded-2xl border border-slate-200 text-left space-y-1.5 shadow-2xs">
                    <div className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-blue-600" /> Active DiaCare Modules Collected:
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-600 font-semibold">
                      <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-500" /> Blood Sugar</span>
                      <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-500" /> Medications</span>
                      <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-500" /> Meal Plans</span>
                      <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-500" /> Lab Reports</span>
                    </div>
                  </div>

                  <FloatingChips isWelcome={true} onSelectChip={handleSendMessage} />
                </div>
              ) : (
                <>
                  {messages.map((msg, idx) => (
                    <ChatMessage key={msg._id || idx} message={msg} />
                  ))}

                  {/* Smart Follow-up Chips below latest message */}
                  {!isLoading && messages.length > 0 && (
                    <FloatingChips isWelcome={false} onSelectChip={handleSendMessage} />
                  )}
                </>
              )}

              {/* Thinking State */}
              {isLoading && (
                <div className="flex items-start gap-2.5 my-3 animate-fadeIn">
                  <div className="w-7 h-7 rounded-xl bg-blue-600 text-white flex items-center justify-center text-xs shrink-0 shadow-xs">
                    <Bot className="w-4 h-4 animate-pulse" />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-2xs space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-blue-600">
                      <Sparkles className="w-3.5 h-3.5 animate-spin" />
                      <span>Analyzing your health data...</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400">
                      <span>Synthesizing records across DiaCare AI</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Collapsible Patient Snapshot Panel */}
            {isPanelOpen && (
              <FloatingRelatedPanel
                context={patientContext}
                isLoading={isFetchingContext}
                onRefresh={fetchPatientContext}
              />
            )}
          </div>

          {/* Scroll to Bottom Button */}
          {showScrollBottom && (
            <button
              onClick={scrollToBottom}
              className="absolute bottom-16 right-4 p-2 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition-all z-20 animate-bounce"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Sticky Input Bar */}
          <FloatingChatInput
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            onStopGenerating={() => setIsLoading(false)}
          />
        </div>
      )}
    </>
  );
};

export default FloatingAiChatBot;
