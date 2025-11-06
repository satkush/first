import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns';

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function formatMessageTime(date: Date): string {
  if (isToday(date)) {
    return format(date, 'HH:mm');
  } else if (isYesterday(date)) {
    return 'Yesterday';
  } else {
    return format(date, 'dd/MM/yyyy');
  }
}

export function formatChatTime(date: Date): string {
  if (isToday(date)) {
    return format(date, 'HH:mm');
  } else if (isYesterday(date)) {
    return 'Yesterday';
  } else {
    return format(date, 'dd/MM/yy');
  }
}

export function formatLastSeen(date: Date): string {
  if (isToday(date)) {
    return `today at ${format(date, 'HH:mm')}`;
  } else if (isYesterday(date)) {
    return `yesterday at ${format(date, 'HH:mm')}`;
  } else {
    return format(date, 'dd/MM/yyyy');
  }
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getChatName(chat: any, currentUserId: string, users: any[]): string {
  if (chat.type === 'group') {
    return chat.name || 'Group Chat';
  }
  
  const otherUserId = chat.participants.find((id: string) => id !== currentUserId);
  const otherUser = users.find(u => u.id === otherUserId);
  return otherUser?.username || 'Unknown User';
}

export function getChatAvatar(chat: any, currentUserId: string, users: any[]): string | undefined {
  if (chat.type === 'group') {
    return chat.avatar;
  }
  
  const otherUserId = chat.participants.find((id: string) => id !== currentUserId);
  const otherUser = users.find(u => u.id === otherUserId);
  return otherUser?.avatar;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}
