import { create } from 'zustand';
import { User, Chat, Message, TypingIndicator } from '@/types';

interface AppState {
  currentUser: User | null;
  users: User[];
  chats: Chat[];
  messages: Map<string, Message[]>;
  selectedChatId: string | null;
  typingIndicators: TypingIndicator[];
  searchQuery: string;
  
  setCurrentUser: (user: User | null) => void;
  setUsers: (users: User[]) => void;
  updateUserStatus: (userId: string, status: 'online' | 'offline') => void;
  setChats: (chats: Chat[]) => void;
  addChat: (chat: Chat) => void;
  updateChat: (chatId: string, updates: Partial<Chat>) => void;
  setMessages: (chatId: string, messages: Message[]) => void;
  addMessage: (message: Message) => void;
  updateMessageStatus: (messageId: string, status: Message['status']) => void;
  setSelectedChatId: (chatId: string | null) => void;
  addTypingIndicator: (indicator: TypingIndicator) => void;
  removeTypingIndicator: (chatId: string, userId: string) => void;
  setSearchQuery: (query: string) => void;
  logout: () => void;
}

export const useStore = create<AppState>((set) => ({
  currentUser: null,
  users: [],
  chats: [],
  messages: new Map(),
  selectedChatId: null,
  typingIndicators: [],
  searchQuery: '',

  setCurrentUser: (user) => set({ currentUser: user }),

  setUsers: (users) => set({ users }),

  updateUserStatus: (userId, status) =>
    set((state) => ({
      users: state.users.map((u) =>
        u.id === userId ? { ...u, status, lastSeen: status === 'offline' ? new Date() : u.lastSeen } : u
      ),
    })),

  setChats: (chats) => set({ chats }),

  addChat: (chat) =>
    set((state) => ({
      chats: [chat, ...state.chats],
    })),

  updateChat: (chatId, updates) =>
    set((state) => ({
      chats: state.chats.map((c) => (c.id === chatId ? { ...c, ...updates } : c)),
    })),

  setMessages: (chatId, messages) =>
    set((state) => {
      const newMessages = new Map(state.messages);
      newMessages.set(chatId, messages);
      return { messages: newMessages };
    }),

  addMessage: (message) =>
    set((state) => {
      const newMessages = new Map(state.messages);
      const chatMessages = newMessages.get(message.chatId) || [];
      newMessages.set(message.chatId, [...chatMessages, message]);

      const updatedChats = state.chats.map((chat) => {
        if (chat.id === message.chatId) {
          return {
            ...chat,
            lastMessage: message,
            updatedAt: message.timestamp,
            unreadCount: message.senderId !== state.currentUser?.id ? chat.unreadCount + 1 : chat.unreadCount,
          };
        }
        return chat;
      });

      return {
        messages: newMessages,
        chats: updatedChats.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()),
      };
    }),

  updateMessageStatus: (messageId, status) =>
    set((state) => {
      const newMessages = new Map(state.messages);
      newMessages.forEach((messages, chatId) => {
        const updated = messages.map((m) => (m.id === messageId ? { ...m, status } : m));
        newMessages.set(chatId, updated);
      });
      return { messages: newMessages };
    }),

  setSelectedChatId: (chatId) => set({ selectedChatId: chatId }),

  addTypingIndicator: (indicator) =>
    set((state) => {
      const exists = state.typingIndicators.some(
        (t) => t.chatId === indicator.chatId && t.userId === indicator.userId
      );
      if (exists) return state;
      return { typingIndicators: [...state.typingIndicators, indicator] };
    }),

  removeTypingIndicator: (chatId, userId) =>
    set((state) => ({
      typingIndicators: state.typingIndicators.filter(
        (t) => !(t.chatId === chatId && t.userId === userId)
      ),
    })),

  setSearchQuery: (query) => set({ searchQuery: query }),

  logout: () =>
    set({
      currentUser: null,
      users: [],
      chats: [],
      messages: new Map(),
      selectedChatId: null,
      typingIndicators: [],
      searchQuery: '',
    }),
}));
