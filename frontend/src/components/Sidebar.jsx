// frontend/src/components/Sidebar.jsx
import React, { useEffect } from 'react';
import { useChatStore } from '../store/chatStore';
import { Plus, MessageSquare, GraduationCap } from 'lucide-react';

export default function Sidebar() {
  const { conversations, currentConversationId, fetchConversations, selectConversation, createNewConversation } = useChatStore();

  useEffect(() => {
    fetchConversations();
  }, []);

  return (
    <div className="w-64 bg-slate-900 text-slate-100 flex flex-col h-full border-r border-slate-800">
      <div className="p-4 border-b border-slate-800 flex items-center gap-3">
        <GraduationCap className="text-blue-400 w-6 h-6" />
        <span className="font-bold tracking-wider uppercase text-sm">Nexus Core AI</span>
      </div>
      
      <button 
        onClick={createNewConversation}
        className="m-4 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 transition-colors text-white py-2 px-4 rounded-xl text-sm font-medium shadow-md"
      >
        <Plus className="w-4 h-4" /> New Workspace Chat
      </button>

      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {conversations.map((c) => (
          <button
            key={c._id}
            onClick={() => selectConversation(c._id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm font-medium transition-all ${
              currentConversationId === c._id 
                ? 'bg-slate-800 text-white border-l-4 border-blue-500 pl-2' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-4 h-4 shrink-0 opacity-70" />
            <span className="truncate">{c.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}