import React, { useState, useEffect, useRef } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useUserStore } from '../store/userStore';
import { X, Send } from 'lucide-react';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  driverId: string;
  driverName?: string;
}

export default function ChatModal({ isOpen, onClose, driverId, driverName }: ChatModalProps) {
  const { user, role } = useUserStore();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || !driverId) return;

    const q = query(
      collection(db, 'messages'),
      where('driverId', '==', driverId),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(fetched);
    });

    return () => unsubscribe();
  }, [isOpen, driverId]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const messageText = newMessage.trim();
    setNewMessage('');

    try {
      await addDoc(collection(db, 'messages'), {
        text: messageText,
        driverId,
        senderId: user.uid,
        senderRole: role,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col w-80 h-[500px] bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden">
      <div className="bg-slate-900 text-white px-4 py-3 flex justify-between items-center shrink-0">
        <div>
          <h3 className="font-bold text-sm tracking-tight uppercase italic text-amber-500">Dispatch Chat</h3>
          {role === 'admin' && driverName && <p className="text-[10px] text-slate-400 capitalize">{driverName}</p>}
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-slate-50 flex flex-col gap-3">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-slate-400 mt-10">No messages yet. Start the conversation!</p>
        ) : (
          messages.map(msg => {
            const isMe = msg.senderId === user?.uid;
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${isMe ? 'bg-amber-500 text-slate-900 rounded-br-none' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'}`}>
                  {msg.text}
                </div>
                <span className="text-[9px] text-slate-400 mt-1 uppercase tracking-wider font-mono">
                  {msg.senderRole === 'admin' ? 'Dispatch' : 'Driver'}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-100 flex gap-2">
        <input 
          type="text" 
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..." 
          className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
        <button 
          type="submit" 
          disabled={!newMessage.trim()}
          className="bg-slate-900 text-white p-2 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
