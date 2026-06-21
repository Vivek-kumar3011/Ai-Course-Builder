// frontend/src/components/MessageBubble.jsx
import React from 'react';
import ReactMarkdown from 'react-markdown';

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex w-full my-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm text-sm leading-relaxed ${
        isUser 
          ? 'bg-blue-600 text-white rounded-br-none' 
          : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
      }`}>
        <div className="font-bold text-[10px] uppercase tracking-wider mb-1 opacity-60">
          {isUser ? 'Developer' : 'System Architect'}
        </div>
        <div className="prose prose-sm max-w-none">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}