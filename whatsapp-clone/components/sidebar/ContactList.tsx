'use client';

import { useStore } from '@/lib/store';
import Avatar from '@/components/common/Avatar';
import { getSocket } from '@/lib/socket';

interface ContactListProps {
  onClose: () => void;
}

export default function ContactList({ onClose }: ContactListProps) {
  const { users, currentUser, chats, addChat, setSelectedChatId } = useStore();

  const handleContactClick = async (userId: string) => {
    try {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participantId: userId }),
      });

      const result = await response.json();

      if (result.success) {
        const existingChat = chats.find(c => c.id === result.data.id);
        if (!existingChat) {
          addChat(result.data);
          
          const socket = getSocket();
          if (socket.connected) {
            socket.emit('chat:created', { chat: result.data });
          }
        }
        setSelectedChatId(result.data.id);
        onClose();
      }
    } catch (error) {
      console.error('Error creating chat:', error);
    }
  };

  const availableContacts = users.filter(u => u.id !== currentUser?.id);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">Select Contact</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {availableContacts.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <p>No contacts available</p>
            </div>
          ) : (
            availableContacts.map((user) => (
              <div
                key={user.id}
                onClick={() => handleContactClick(user.id)}
                className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition"
              >
                <Avatar name={user.username} avatar={user.avatar} status={user.status} />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{user.username}</h3>
                  <p className="text-sm text-gray-600 truncate">{user.about || 'Hey there!'}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
