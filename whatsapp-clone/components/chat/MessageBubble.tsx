import { Message } from '@/types';
import { formatMessageTime } from '@/lib/utils';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  senderName?: string;
}

export default function MessageBubble({ message, isOwn, senderName }: MessageBubbleProps) {
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2`}>
      <div
        className={`max-w-[70%] rounded-lg px-4 py-2 ${
          isOwn
            ? 'bg-teal-500 text-white rounded-br-none'
            : 'bg-white text-gray-900 rounded-bl-none shadow-sm'
        }`}
      >
        {!isOwn && senderName && (
          <p className="text-xs font-semibold text-teal-600 mb-1">{senderName}</p>
        )}
        <p className="text-sm break-words whitespace-pre-wrap">{message.content}</p>
        <div className={`flex items-center justify-end gap-1 mt-1 text-xs ${
          isOwn ? 'text-teal-100' : 'text-gray-500'
        }`}>
          <span>{formatMessageTime(message.timestamp)}</span>
          {isOwn && (
            <span>
              {message.status === 'sent' && '✓'}
              {message.status === 'delivered' && '✓✓'}
              {message.status === 'read' && <span className="text-blue-300">✓✓</span>}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
