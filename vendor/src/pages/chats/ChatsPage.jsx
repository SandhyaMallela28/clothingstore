import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiSend, FiMessageSquare } from 'react-icons/fi';
import api from '../../services/api';
import dayjs from 'dayjs';
import { io } from 'socket.io-client';

let socket = null;

export default function ChatsPage() {
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const bottomRef = useRef(null);

  const { data } = useQuery({
    queryKey: ['vendor-chats'],
    queryFn: () => api.get('/chats/rooms').then((r) => r.data.data),
    refetchInterval: 30000,
  });

  useEffect(() => {
    const token = localStorage.getItem('vendorToken');
    socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', { auth: { token } });
    return () => { if (socket) socket.disconnect(); };
  }, []);

  useEffect(() => {
    if (!selectedRoom) return;
    setMessages([]);
    api.get(`/chats/rooms/${selectedRoom._id}/messages`).then((r) => setMessages(r.data.data.messages || []));
    if (socket) {
      socket.emit('chat:join', { roomId: selectedRoom._id });
      socket.on('chat:message', (msg) => {
        setMessages((prev) => [...prev, msg]);
      });
    }
    return () => { if (socket) socket.off('chat:message'); };
  }, [selectedRoom]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!message.trim() || !selectedRoom || !socket) return;
    socket.emit('chat:message', { roomId: selectedRoom._id, content: message });
    setMessage('');
  };

  const rooms = data?.rooms || [];

  return (
    <div className="space-y-0">
      <div className="mb-4">
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Chats</h1>
        <p className="text-sm text-gray-500 mt-1">Customer conversations</p>
      </div>

      <div className="card flex overflow-hidden" style={{ height: '70vh' }}>
        {/* Rooms list */}
        <div className="w-72 border-r border-gray-200 dark:border-gray-700 flex flex-col flex-shrink-0">
          <div className="p-3 border-b border-gray-200 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Conversations</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {rooms.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-sm">No conversations</div>
            ) : (
              rooms.map((room) => (
                <button
                  key={room._id}
                  onClick={() => setSelectedRoom(room)}
                  className={`w-full px-3 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700/50 ${selectedRoom?._id === room._id ? 'bg-brand/5 dark:bg-brand/10' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center text-brand font-semibold text-xs flex-shrink-0">
                      {room.customer?.firstName?.[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {room.customer?.firstName} {room.customer?.lastName}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{room.lastMessage?.content || 'No messages'}</p>
                    </div>
                    {room.unreadCount > 0 && (
                      <span className="ml-auto w-5 h-5 rounded-full bg-brand text-white text-xs flex items-center justify-center flex-shrink-0">
                        {room.unreadCount}
                      </span>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat window */}
        {selectedRoom ? (
          <div className="flex-1 flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <p className="font-medium text-gray-900 dark:text-white">
                {selectedRoom.customer?.firstName} {selectedRoom.customer?.lastName}
              </p>
              <p className="text-xs text-gray-400">{selectedRoom.customer?.email}</p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, i) => {
                const isVendor = m.sender?.role === 'vendor';
                return (
                  <div key={i} className={`flex ${isVendor ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm ${isVendor ? 'bg-brand text-white rounded-br-sm' : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-sm'}`}>
                      <p>{m.content}</p>
                      <p className={`text-xs mt-1 ${isVendor ? 'text-white/70' : 'text-gray-400'}`}>
                        {dayjs(m.createdAt).format('HH:mm')}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex gap-3">
              <input
                className="input flex-1"
                placeholder="Type a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              />
              <button onClick={sendMessage} className="btn-primary px-3">
                <FiSend size={16} />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <FiMessageSquare size={40} className="mx-auto mb-3 opacity-30" />
              <p>Select a conversation</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
