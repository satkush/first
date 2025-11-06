'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { connectSocket, disconnectSocket, getSocket } from '@/lib/socket';
import Sidebar from '@/components/sidebar/Sidebar';
import ChatWindow from '@/components/chat/ChatWindow';

export default function ChatPage() {
  const router = useRouter();
  const {
    setCurrentUser,
    setUsers,
    setChats,
    addMessage,
    updateMessageStatus,
    updateUserStatus,
    addTypingIndicator,
    removeTypingIndicator,
    addChat,
  } = useStore();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeApp();

    return () => {
      disconnectSocket();
    };
  }, []);

  const initializeApp = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const userResponse = await fetch('/api/auth/me');
      const userData = await userResponse.json();

      if (!userData.success) {
        router.push('/login');
        return;
      }

      setCurrentUser(userData.user);

      const [usersResponse, chatsResponse] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/contacts'),
      ]);

      const usersData = await usersResponse.json();
      const chatsData = await chatsResponse.json();

      if (usersData.success) {
        setUsers(usersData.data);
      }

      if (chatsData.success) {
        setChats(
          chatsData.data.map((chat: any) => ({
            ...chat,
            createdAt: new Date(chat.createdAt),
            updatedAt: new Date(chat.updatedAt),
            lastMessage: chat.lastMessage
              ? {
                  ...chat.lastMessage,
                  timestamp: new Date(chat.lastMessage.timestamp),
                }
              : undefined,
          }))
        );
      }

      const socket = connectSocket(token);

      socket.on('connected', (data) => {
        console.log('Socket connected:', data);
      });

      socket.on('message:new', (message) => {
        addMessage({
          ...message,
          timestamp: new Date(message.timestamp),
        });

        socket.emit('message:delivered', {
          messageId: message.id,
          senderId: message.senderId,
        });
      });

      socket.on('message:sent', ({ messageId, status }) => {
        updateMessageStatus(messageId, status);
      });

      socket.on('message:status', ({ messageId, status }) => {
        updateMessageStatus(messageId, status);
      });

      socket.on('user:status', ({ userId, status }) => {
        updateUserStatus(userId, status);
      });

      socket.on('typing:start', (data) => {
        addTypingIndicator(data);
      });

      socket.on('typing:stop', ({ chatId, userId }) => {
        removeTypingIndicator(chatId, userId);
      });

      socket.on('chat:new', (chat) => {
        addChat({
          ...chat,
          createdAt: new Date(chat.createdAt),
          updatedAt: new Date(chat.updatedAt),
        });
      });

      setLoading(false);
    } catch (error) {
      console.error('Initialization error:', error);
      router.push('/login');
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">💬</div>
          <p className="text-gray-600">Loading WhatsApp Clone...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-white">
      <Sidebar />
      <ChatWindow />
    </div>
  );
}
