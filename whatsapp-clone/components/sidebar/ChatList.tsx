'use client';

import { useStore } from '@/lib/store';
import { getChatName, getChatAvatar, formatChatTime, truncateText } from '@/lib/utils';
import Avatar from '@/components/common/Avatar';

export default function ChatList() {
  const { chats, users, currentUser, selectedChatId, setSelectedChatId } = useStore();

  const handleChatClick = (chatId: string) => {
    setSelectedChatId(chatId);
  };

  if (chats.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-center">
        <div>
          <div className="text-6xl mb-4">💬</div>
          <p className="text-gray-500">No chats yet</p>
          <p className="text-sm text-gray-400 mt-2">Start a conversation from contacts</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {chats.map((chat) => {
        const chatName = getChatName(chat, currentUser?.id || '', users);
        const chatAvatar = getChatAvatar(chat, currentUser?.id || '', users);
        const isSelected = chat.id === selectedChatId;
        const otherUserId = chat.participants.find(id => id !== currentUser?.id);
        const otherUser = users.find(u => u.id === otherUserId);

        return (
          <div
            key={chat.id}
            onClick={() => handleChatClick(chat.id)}
            className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition ${
              isSelected ? 'bg-gray-100' : ''
            }`}
          >
            <Avatar
              name={chatName}
              avatar={chatAvatar}
              status={chat.type === 'private' ? otherUser?.status : undefined}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-gray-900 truncate">{chatName}</h3>
                {chat.lastMessage && (
                  <span className="text-xs text-gray-500">
                    {formatChatTime(chat.lastMessage.timestamp)}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600 truncate">
                  {chat.lastMessage ? truncateText(chat.lastMessage.content, 30) : 'No messages yet'}
                </p>
                {chat.unreadCount > 0 && (
                  <span className="bg-teal-500 text-white text-xs font-semibold px-2 py-1 rounded-full min-w-[20px] text-center">
                    {chat.unreadCount}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
