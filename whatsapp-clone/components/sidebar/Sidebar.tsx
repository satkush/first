'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import Avatar from '@/components/common/Avatar';
import ChatList from './ChatList';
import ContactList from './ContactList';

export default function Sidebar() {
  const router = useRouter();
  const { currentUser, setSearchQuery } = useStore();
  const [showContacts, setShowContacts] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      localStorage.removeItem('token');
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <>
      <div className="w-full md:w-96 bg-white border-r border-gray-200 flex flex-col h-full">
        <div className="bg-gray-100 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar name={currentUser?.username || 'User'} avatar={currentUser?.avatar} />
            <div>
              <h2 className="font-semibold text-gray-900">{currentUser?.username}</h2>
              <p className="text-xs text-gray-600">{currentUser?.status}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowContacts(true)}
              className="p-2 hover:bg-gray-200 rounded-full transition"
              title="New Chat"
            >
              <span className="text-xl">✏️</span>
            </button>
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 hover:bg-gray-200 rounded-full transition"
                title="Menu"
              >
                <span className="text-xl">⋮</span>
              </button>
              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 text-gray-700"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-3 bg-white border-b border-gray-200">
          <div className="relative">
            <input
              type="text"
              placeholder="Search or start new chat"
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          </div>
        </div>

        <ChatList />
      </div>

      {showContacts && <ContactList onClose={() => setShowContacts(false)} />}
      {showMenu && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowMenu(false)}
        />
      )}
    </>
  );
}
