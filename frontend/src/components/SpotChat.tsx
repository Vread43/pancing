import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { api, ChatMessage } from '../lib/api';

export default function SpotChat({ spotId }: { spotId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.chat.list(spotId).then((msgs) => {
      setMessages(msgs);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [spotId]);

  const socketRef = useRef<ReturnType<typeof io> | null>(null);

  useEffect(() => {
    const socket = io(window.location.origin, { path: '/socket.io', transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.emit('join_spot', spotId);

    socket.on('new_message', (msg: ChatMessage) => {
      if (msg.spotId === spotId) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => {
      socket.emit('leave_spot', spotId);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [spotId]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setSending(true);
    setInput('');
    socketRef.current?.emit('chat_message', { spotId, message: text, author: 'anonymous' });
    setSending(false);
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden border border-white/10">
      <div className="px-4 py-3 bg-white/5 border-b border-white/10">
        <h4 className="font-semibold text-white">💬 Siapa kat sini? Ada strike?</h4>
        <p className="text-xs text-slate-500 mt-0.5">Chat masa nyata dengan kaki pancing di spot ini</p>
      </div>
      <div
        ref={listRef}
        className="h-48 overflow-y-auto p-3 space-y-2 bg-ocean-950/30"
      >
        {loading ? (
          <p className="text-sm text-slate-500">Memuatkan...</p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-slate-500">Tiada mesej lagi. Mulakan perbualan!</p>
        ) : (
          messages.map((m) => (
            <div key={m.id} className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-medium text-accent-light">{m.author}</span>
                <span className="text-[10px] text-slate-500">
                  {new Date(m.createdAt).toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-sm text-slate-300 break-words">{m.message}</p>
            </div>
          ))
        )}
      </div>
      <form onSubmit={handleSend} className="p-3 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tulis mesej..."
            maxLength={500}
            className="flex-1 px-4 py-2.5 rounded-full bg-white/5 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-accent-blue/50"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="px-4 py-2.5 rounded-full bg-accent-blue/40 text-accent-light font-medium text-sm disabled:opacity-50"
          >
            Hantar
          </button>
        </div>
      </form>
    </div>
  );
}
