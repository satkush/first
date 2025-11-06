import { User, Message, Chat } from '@/types';

class Database {
  private users: Map<string, User> = new Map();
  private messages: Map<string, Message> = new Map();
  private chats: Map<string, Chat> = new Map();
  private userChats: Map<string, Set<string>> = new Map();

  // User operations
  createUser(user: User): User {
    this.users.set(user.id, user);
    this.userChats.set(user.id, new Set());
    return user;
  }

  getUserById(id: string): User | undefined {
    return this.users.get(id);
  }

  getUserByEmail(email: string): User | undefined {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  getUserByUsername(username: string): User | undefined {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  getAllUsers(): User[] {
    return Array.from(this.users.values()).map(u => {
      const { password, ...userWithoutPassword } = u;
      return userWithoutPassword as User;
    });
  }

  updateUserStatus(userId: string, status: 'online' | 'offline'): void {
    const user = this.users.get(userId);
    if (user) {
      user.status = status;
      if (status === 'offline') {
        user.lastSeen = new Date();
      }
    }
  }

  updateUser(userId: string, updates: Partial<User>): User | undefined {
    const user = this.users.get(userId);
    if (user) {
      Object.assign(user, updates);
      return user;
    }
    return undefined;
  }

  // Chat operations
  createChat(chat: Chat): Chat {
    this.chats.set(chat.id, chat);
    chat.participants.forEach(userId => {
      const userChatSet = this.userChats.get(userId);
      if (userChatSet) {
        userChatSet.add(chat.id);
      }
    });
    return chat;
  }

  getChatById(id: string): Chat | undefined {
    return this.chats.get(id);
  }

  getUserChats(userId: string): Chat[] {
    const chatIds = this.userChats.get(userId);
    if (!chatIds) return [];
    
    return Array.from(chatIds)
      .map(id => this.chats.get(id))
      .filter((chat): chat is Chat => chat !== undefined)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  findPrivateChat(user1Id: string, user2Id: string): Chat | undefined {
    const user1Chats = this.userChats.get(user1Id);
    if (!user1Chats) return undefined;

    for (const chatId of user1Chats) {
      const chat = this.chats.get(chatId);
      if (
        chat &&
        chat.type === 'private' &&
        chat.participants.includes(user1Id) &&
        chat.participants.includes(user2Id)
      ) {
        return chat;
      }
    }
    return undefined;
  }

  updateChat(chatId: string, updates: Partial<Chat>): Chat | undefined {
    const chat = this.chats.get(chatId);
    if (chat) {
      Object.assign(chat, updates);
      return chat;
    }
    return undefined;
  }

  // Message operations
  createMessage(message: Message): Message {
    this.messages.set(message.id, message);
    
    const chat = this.chats.get(message.chatId);
    if (chat) {
      chat.lastMessage = message;
      chat.updatedAt = new Date();
      
      chat.participants.forEach(participantId => {
        if (participantId !== message.senderId) {
          chat.unreadCount++;
        }
      });
    }
    
    return message;
  }

  getMessageById(id: string): Message | undefined {
    return this.messages.get(id);
  }

  getChatMessages(chatId: string, limit: number = 50): Message[] {
    return Array.from(this.messages.values())
      .filter(m => m.chatId === chatId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
      .slice(-limit);
  }

  updateMessageStatus(messageId: string, status: Message['status']): Message | undefined {
    const message = this.messages.get(messageId);
    if (message) {
      message.status = status;
      return message;
    }
    return undefined;
  }

  markChatAsRead(chatId: string, userId: string): void {
    const chat = this.chats.get(chatId);
    if (chat) {
      chat.unreadCount = 0;
      
      const messages = this.getChatMessages(chatId);
      messages.forEach(msg => {
        if (msg.senderId !== userId && msg.status !== 'read') {
          msg.status = 'read';
        }
      });
    }
  }

  searchMessages(query: string, userId: string): Message[] {
    const userChatIds = this.userChats.get(userId);
    if (!userChatIds) return [];

    return Array.from(this.messages.values())
      .filter(m => 
        userChatIds.has(m.chatId) &&
        m.content.toLowerCase().includes(query.toLowerCase())
      )
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 50);
  }
}

export const db = new Database();

// Initialize with some demo users
const demoUsers = [
  {
    id: 'demo-user-1',
    username: 'Alice',
    email: 'alice@example.com',
    password: '$2a$10$YourHashedPasswordHere',
    status: 'online' as const,
    about: 'Hey there! I am using WhatsApp Clone',
  },
  {
    id: 'demo-user-2',
    username: 'Bob',
    email: 'bob@example.com',
    password: '$2a$10$YourHashedPasswordHere',
    status: 'offline' as const,
    about: 'Available',
  },
];

demoUsers.forEach(user => db.createUser(user));
