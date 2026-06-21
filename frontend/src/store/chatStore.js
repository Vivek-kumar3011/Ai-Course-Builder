// frontend/src/store/chatStore.js
import { create } from 'zustand';
import { io } from 'socket.io-client';
import axios from 'axios';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';
const BASE_URL = import.meta.env.VITE_BACKEND_URL ? import.meta.env.VITE_BACKEND_URL.replace(/\/api$/, '') : 'http://localhost:3000';

export const useChatStore = create((set, get) => ({
  socket: null,
  conversations: [],
  currentConversationId: null,
  messages: [],

  initSocket: () => {
    if (get().socket) return;
    const socketInstance = io(SOCKET_URL);

    socketInstance.on('message_received', (msg) => {
      set((state) => ({ messages: [...state.messages, msg] }));
    });

    set({ socket: socketInstance });
  },

  fetchConversations: async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/conversations`);
      set({ conversations: res.data });
      
      // Auto-Provisioning: If the database has zero records, boot up a fresh stream session
      if (res.data.length === 0) {
        get().createNewConversation();
      } else if (!get().currentConversationId) {
        get().selectConversation(res.data[0]._id);
      }
    } catch (err) {
      console.error('Error compiling history states from database:', err);
      if (get().conversations.length === 0) {
        get().createNewConversation();
      }
    }
  },

  selectConversation: (id) => {
    set({ currentConversationId: id, messages: [] });
    const socket = get().socket;
    if (socket) {
      socket.emit('join_conversation', { conversationId: id });
    }
  },

  createNewConversation: () => {
    const newId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
    const newThread = { _id: newId, title: `Chat Thread #${get().conversations.length + 1}` };
    
    set((state) => ({
      conversations: [newThread, ...state.conversations],
      currentConversationId: newId,
      messages: []
    }));
    
    const socket = get().socket;
    if (socket) {
      socket.emit('join_conversation', { conversationId: newId });
    }
  },

  sendMessage: (text) => {
    let id = get().currentConversationId;
    
    if (!id) {
      get().createNewConversation();
      id = get().currentConversationId;
    }
    
    const socket = get().socket;
    if (socket && id) {
      socket.emit('send_message', { conversationId: id, message: text });
    }
  }
}));