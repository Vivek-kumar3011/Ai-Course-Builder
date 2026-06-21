// frontend/src/components/ChatWindow.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useChatStore } from '../store/chatStore';
import MessageBubble from './MessageBubble';
import { Send } from 'lucide-react';

export default function ChatWindow() {
  const { messages, sendMessage, initSocket } = useChatStore();
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);

  useEffect(() => {
    initSocket();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleDispatch = () => {
    if (!input.trim()) return;
    sendMessage(input.trim());
    setInput('');
  };
}