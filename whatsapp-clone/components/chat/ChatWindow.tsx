'use client';

import { useEffect, useRef, useState } from 'react';
import { useStore } from '@/lib/store';
import { getChatName, getChatAvatar, formatLastSeen } from '@/lib/utils';
import { getSocket } from '@/lib/socket';
import { generateId } from '@/lib/utils';
import { Message } from '@/types';
import Avatar from '@/components/common/Avatar';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';

export default function ChatWindow() {
  const {
    selectedChatId,
    chats,
    users,
    currentUser,
    messages,
    setMessages,
    addMessage,
    typingIndicators,
  } = useStore();

  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const selectedChat = chats.find((c) => c.id === selectedChatId);
  const chatMessages = selectedChatId ? messages.get(selectedChatId) || [] : [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  useEffect(() => {
    if (selectedChatId) {
      loadMessages();
    }
  }, [selectedChatId]);

  const loadMessages = async () => {
    if (!selectedChatId) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/messages?chatId=${selectedChatId}`);
      const result = await response.json();

      if (result.success) {
        setMessages(selectedChatId, result.data.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        })));
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = (content: string) => {
    if (!selectedChat || !currentUser) return;

    const newMessage: Message = {
      id: generateId(),
      chatId: selectedChat.id,
      senderId: currentUser.id,
      content,
      type: 'text',
      timestamp: new Date(),
      status: 'sent',
    };

    addMessage(newMessage);

    const socket = getSocket();
    if (socket.connected) {
      socket.emit('message:send', {
        ...newMessage,
        participants: selectedChat.participants,
      });
    }
  };

  const handleTyping = (isTyping: boolean) => {
    if (!selectedChat || !currentUser) return;

    const socket = getSocket();
    if (socket.connected) {
      if (isTyping) {
        socket.emit('typing:start', {
          chatId: selectedChat.id,
          participants: selectedChat.participants,
          username: currentUser.username,
        });
      } else {
        socket.emit('typing:stop', {
          chatId: selectedChat.id,
          participants: selectedChat.participants,
        });
      }
    }
  };

  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-8xl mb-4">💬</div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">WhatsApp Clone</h2>
          <p className="text-gray-500">Select a chat to start messaging</p>
        </div>
      </div>
    );
  }

  const chatName = getChatName(selectedChat, currentUser?.id || '', users);
  const chatAvatar = getChatAvatar(selectedChat, currentUser?.id || '', users);
  const otherUserId = selectedChat.participants.find((id) => id !== currentUser?.id);
  const otherUser = users.find((u) => u.id === otherUserId);

  const chatTypingIndicators = typingIndicators.filter(
    (t) => t.chatId === selectedChatId && t.userId !== currentUser?.id
  );

  return (
    <div className="flex-1 flex flex-col bg-gray-50">
      <div className="bg-gray-100 p-4 border-b border-gray-200 flex items-center gap-3">
        <Avatar name={chatName} avatar={chatAvatar} status={otherUser?.status} />
        <div className="flex-1">
          <h2 className="font-semibold text-gray-900">{chatName}</h2>
          <p className="text-xs text-gray-600">
            {otherUser?.status === 'online'
              ? 'online'
              : otherUser?.lastSeen
              ? `last seen ${formatLastSeen(otherUser.lastSeen)}`
              : 'offline'}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500">Loading messages...</div>
          </div>
        ) : chatMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-gray-500">
              <p>No messages yet</p>
              <p className="text-sm mt-2">Send a message to start the conversation</p>
            </div>
          </div>
        ) : (
          <>
            {chatMessages.map((message) => {
              const sender = users.find((u) => u.id === message.senderId);
              return (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isOwn={message.senderId === currentUser?.id}
                  senderName={sender?.username}
                />
              );
            })}
            {chatTypingIndicators.length > 0 && (
              <div className="flex justify-start mb-2">
                <div className="bg-white rounded-lg px-4 py-2 shadow-sm">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <MessageInput onSend={handleSendMessage} onTyping={handleTyping} />
    </div>
  );
}
