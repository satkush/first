export interface User {
  id: string;
  username: string;
  email: string;
  password?: string;
  avatar?: string;
  status: 'online' | 'offline';
  lastSeen?: Date;
  about?: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'audio';
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  replyTo?: string;
}

export interface Chat {
  id: string;
  type: 'private' | 'group';
  participants: string[];
  name?: string;
  avatar?: string;
  lastMessage?: Message;
  unreadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TypingIndicator {
  chatId: string;
  userId: string;
  username: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  message?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
