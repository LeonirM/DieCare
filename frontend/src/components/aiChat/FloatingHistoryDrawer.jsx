import React, { useState } from 'react';
import { Plus, MessageSquare, Search, Trash2, Edit3, X, Check } from 'lucide-react';

const FloatingHistoryDrawer = ({
  isOpen,
  onClose,
  chats = [],
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onRenameChat,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingChatId, setEditingChatId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  if (!isOpen) return null;

  const filteredChats = chats.filter((c) =>
    (c.title || 'New Conversation').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStartRename = (e, chat) => {
    e.stopPropagation();
    setEditingChatId(chat._id);
    setEditTitle(chat.title || 'New Conversation');
  };

  const handleSaveRename = (e, chatId) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      onRenameChat(chatId, editTitle.trim());
    }
    setEditingChatId(null);
  };

  return (
    <div className="absolute inset-0 z-30 bg-white/95 backdrop-blur-xs flex flex-col p-4 space-y-3 animate-fadeIn">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">Chat History</h4>
        <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg">
          <X className="w-4 h-4" />
        </button>
      </div>

      <button
        onClick={() => {
          onNewChat();
          onClose();
        }}
        className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-2xs transition-colors"
      >
        <Plus className="w-3.5 h-3.5" /> Start New Chat
      </button>

      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          placeholder="Search chats..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar pr-1">
        {filteredChats.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400">No conversations found</div>
        ) : (
          filteredChats.map((chat) => {
            const isActive = activeChatId === chat._id;
            const isEditing = editingChatId === chat._id;

            return (
              <div
                key={chat._id}
                onClick={() => {
                  if (!isEditing) {
                    onSelectChat(chat._id);
                    onClose();
                  }
                }}
                className={`
                  group flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors border
                  ${
                    isActive
                      ? 'bg-blue-50 border-blue-200 text-blue-900 font-bold'
                      : 'bg-transparent border-transparent hover:bg-slate-100 text-slate-700'
                  }
                `}
              >
                <div className="flex items-center gap-2 truncate flex-1 mr-2">
                  <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                  {isEditing ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveRename(e, chat._id);
                      }}
                      className="bg-white border border-blue-400 rounded px-1 py-0.5 text-xs text-slate-900 w-full"
                      autoFocus
                    />
                  ) : (
                    <span className="truncate">{chat.title || 'New Conversation'}</span>
                  )}
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {isEditing ? (
                    <button onClick={(e) => handleSaveRename(e, chat._id)} className="p-1 text-emerald-600">
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <>
                      <button onClick={(e) => handleStartRename(e, chat)} className="p-1 text-slate-400 hover:text-blue-600">
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteChat(chat._id);
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default FloatingHistoryDrawer;
