'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Search, Send, MoreVertical, Phone, Video, ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Contact {
  id: string;
  conversationId: string;
  name: string;
  initials: string;
  color: string;
  role: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
  online: boolean;
}

interface Message {
  id: string;
  senderId: string;
  text: string;
  time: string;
  isOwn: boolean;
}

const avatarColors = [
  'bg-purple-100 text-purple-700',
  'bg-red-100 text-red-700',
  'bg-green-100 text-green-700',
  'bg-teal-100 text-teal-700',
  'bg-blue-100 text-blue-700',
  'bg-orange-100 text-orange-700',
];

function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

function getColor(name: string) {
  const idx = name.charCodeAt(0) % avatarColors.length;
  return avatarColors[idx];
}

function formatTime(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'ahora';
  if (diffMin < 60) return `hace ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `hace ${diffH}h`;
  return 'ayer';
}

function formatMessageTime(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
}

export default function MensajesContent() {
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const supabase = createClient();

  const fetchContacts = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          id,
          last_message,
          last_message_at,
          participant_one,
          participant_two,
          p1:user_profiles!conversations_participant_one_fkey(id, full_name, role),
          p2:user_profiles!conversations_participant_two_fkey(id, full_name, role)
        `)
        .or(`participant_one.eq.${user.id},participant_two.eq.${user.id}`)
        .order('last_message_at', { ascending: false });

      if (error) throw error;

      const mapped: Contact[] = (data || []).map((row: any) => {
        const isP1 = row.participant_one === user.id;
        const other = isP1 ? row.p2 : row.p1;
        const name = other?.full_name || 'Vecino';
        const role = other?.role || 'resident';
        return {
          id: other?.id || row.id,
          conversationId: row.id,
          name,
          initials: getInitials(name),
          color: getColor(name),
          role: role === 'admin' ? 'Administrador' : role === 'security' ? 'Personal de Seguridad' : 'Vecino',
          lastMessage: row.last_message || '',
          lastTime: formatTime(row.last_message_at),
          unread: 0,
          online: false,
        };
      });
      setContacts(mapped);
    } catch (err) {
      console.error('Error fetching contacts:', err);
    } finally {
      setLoadingContacts(false);
    }
  };

  const fetchMessages = async (conversationId: string) => {
    setLoadingMessages(true);
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      setMessages(
        (data || []).map((row: any) => ({
          id: row.id,
          senderId: row.sender_id,
          text: row.content,
          time: formatMessageTime(row.created_at),
          isOwn: row.sender_id === user?.id,
        }))
      );
    } catch (err) {
      console.error('Error fetching messages:', err);
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [user]);

  useEffect(() => {
    if (!selectedContact) return;
    fetchMessages(selectedContact.conversationId);

    // Real-time subscription for messages
    const channel = supabase
      .channel(`messages_${selectedContact.conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${selectedContact.conversationId}`,
        },
        (payload) => {
          const row = payload.new as any;
          setMessages((prev) => [
            ...prev,
            {
              id: row.id,
              senderId: row.sender_id,
              text: row.content,
              time: formatMessageTime(row.created_at),
              isOwn: row.sender_id === user?.id,
            },
          ]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedContact?.conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedContact || !user || sending) return;
    setSending(true);
    const text = newMessage.trim();
    setNewMessage('');
    try {
      const { error } = await supabase.from('messages').insert({
        conversation_id: selectedContact.conversationId,
        sender_id: user.id,
        content: text,
      });
      if (error) throw error;

      // Update conversation last_message
      await supabase
        .from('conversations')
        .update({ last_message: text, last_message_at: new Date().toISOString() })
        .eq('id', selectedContact.conversationId);

      fetchContacts();
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const filteredContacts = contacts.filter(
    (c) => !searchQuery || c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-160px)] min-h-[500px]">
      <div className="flex h-full card-base overflow-hidden">
        {/* Contacts list */}
        <div
          className={`w-full sm:w-80 flex-shrink-0 border-r border-border flex flex-col ${
            selectedContact ? 'hidden sm:flex' : 'flex'
          }`}
        >
          {/* Header */}
          <div className="p-4 border-b border-border">
            <h1 className="text-base font-700 text-foreground mb-3">Mensajes</h1>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar conversación..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 bg-muted rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              />
            </div>
          </div>

          {/* Contact list */}
          <div className="flex-1 overflow-y-auto">
            {loadingContacts ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-3 animate-pulse">
                    <div className="w-10 h-10 rounded-full bg-muted flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-muted rounded w-1/2" />
                      <div className="h-3 bg-muted rounded w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm text-muted-foreground">No hay conversaciones aún</p>
              </div>
            ) : (
              filteredContacts.map((contact) => (
                <button
                  key={contact.conversationId}
                  onClick={() => setSelectedContact(contact)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-muted transition-colors text-left border-b border-border/50 ${
                    selectedContact?.conversationId === contact.conversationId
                      ? 'bg-primary/5 border-l-2 border-l-primary' :''
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <div
                      className={`w-10 h-10 rounded-full ${contact.color} flex items-center justify-center text-xs font-700`}
                    >
                      {contact.initials}
                    </div>
                    {contact.online && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-success rounded-full border-2 border-card" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-600 text-foreground truncate">{contact.name}</span>
                      <span className="text-[10px] text-muted-foreground flex-shrink-0 ml-2">
                        {contact.lastTime}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-0.5">
                      <span className="text-xs text-muted-foreground truncate">{contact.lastMessage}</span>
                      {contact.unread > 0 && (
                        <span className="ml-2 w-5 h-5 bg-primary text-primary-foreground text-[10px] font-700 rounded-full flex items-center justify-center flex-shrink-0">
                          {contact.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat area */}
        {selectedContact ? (
          <div className="flex-1 flex flex-col min-w-0">
            {/* Chat header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
              <button
                onClick={() => setSelectedContact(null)}
                className="sm:hidden p-1.5 rounded-lg hover:bg-muted transition-colors"
              >
                <ArrowLeft size={18} className="text-muted-foreground" />
              </button>
              <div className="relative flex-shrink-0">
                <div
                  className={`w-9 h-9 rounded-full ${selectedContact.color} flex items-center justify-center text-xs font-700`}
                >
                  {selectedContact.initials}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-700 text-foreground truncate">{selectedContact.name}</p>
                <p className="text-[11px] text-muted-foreground">{selectedContact.role}</p>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
                  <Phone size={16} />
                </button>
                <button className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
                  <Video size={16} />
                </button>
                <button className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
                  <MoreVertical size={16} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/20">
              {loadingMessages ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
                      <div className="h-10 w-48 bg-muted rounded-2xl animate-pulse" />
                    </div>
                  ))}
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                        msg.isOwn
                          ? 'bg-primary text-primary-foreground rounded-br-sm'
                          : 'bg-card border border-border text-foreground rounded-bl-sm'
                      }`}
                    >
                      <p className="leading-relaxed">{msg.text}</p>
                      <p
                        className={`text-[10px] mt-1 ${
                          msg.isOwn ? 'text-primary-foreground/70 text-right' : 'text-muted-foreground'
                        }`}
                      >
                        {msg.time}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border bg-card">
              <div className="flex items-end gap-2">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Escribe un mensaje..."
                  rows={1}
                  className="flex-1 px-4 py-2.5 bg-muted rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none transition-all"
                  style={{ maxHeight: 100 }}
                />
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim() || sending}
                  className="w-10 h-10 bg-primary text-primary-foreground rounded-xl flex items-center justify-center hover:opacity-90 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="hidden sm:flex flex-1 items-center justify-center bg-muted/20">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <Send size={28} className="text-muted-foreground" />
              </div>
              <p className="font-600 text-foreground">Selecciona una conversación</p>
              <p className="text-sm text-muted-foreground mt-1">
                Elige un contacto para comenzar a chatear
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
