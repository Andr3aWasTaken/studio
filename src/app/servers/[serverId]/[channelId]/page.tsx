
"use client"

import React, { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { UserSidebar } from '@/components/layout/UserSidebar';
import { MessageList, Message } from '@/components/chat/MessageList';
import { MessageInput } from '@/components/chat/MessageInput';
import { useFirestore, useCollection, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, limit } from 'firebase/firestore';
import { Hash, Bell, Users, Search, Volume2, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { NotificationsPopover } from '@/components/chat/NotificationsPopover';

export default function ChannelPage() {
  const { serverId, channelId } = useParams();
  const router = useRouter();
  const db = useFirestore();
  const { user: currentUser } = useUser();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);

  // Fetch Current Server Details
  const serversQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'servers'));
  }, [db]);
  const { data: servers } = useCollection(serversQuery);
  const currentServer = servers?.find(s => s.id === serverId);

  // Fetch Channels
  const channelsQuery = useMemoFirebase(() => {
    if (!db || !serverId) return null;
    return query(collection(db, 'servers', serverId as string, 'channels'));
  }, [db, serverId]);
  const { data: channels } = useCollection(channelsQuery);
  const currentChannel = channels?.find(c => c.id === channelId);

  // Fetch All Users for Member List
  const usersQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'users'));
  }, [db]);
  const { data: allUsers } = useCollection(usersQuery);

  const handleSendMessage = (content: string, media?: { url: string, type: 'image' | 'video' | 'file' }) => {
    if (!currentUser) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      user: {
        id: currentUser.uid,
        username: currentUser.displayName || 'Utente',
        avatar: currentUser.photoURL || `https://picsum.photos/seed/${currentUser.uid}/200/200`,
        status: 'online'
      },
      content,
      timestamp: new Date(),
      mediaUrl: media?.url,
      mediaType: media?.type
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const filteredMessages = useMemo(() => {
    if (!searchQuery.trim()) return messages;
    return messages.filter(m => 
      m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.user.username.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [messages, searchQuery]);

  return (
    <AppLayout>
      <div className="flex h-screen overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0">
          <div className="h-12 border-b border-border/50 px-4 flex items-center justify-between shadow-sm bg-background/80 backdrop-blur-sm z-10 shrink-0">
            <div className="flex items-center gap-2 font-bold min-w-0">
              {currentChannel?.type === 'voice' ? <Volume2 className="w-5 h-5 text-muted-foreground" /> : <Hash className="w-5 h-5 text-muted-foreground" />}
              <span className="truncate">{currentChannel?.name || "Seleziona un canale"}</span>
            </div>
            
            <div className="flex items-center gap-4 text-muted-foreground">
              {isSearchVisible ? (
                <div className="flex items-center bg-muted rounded-md px-2 h-8 animate-in slide-in-from-right-2">
                  <Search className="w-4 h-4 mr-2" />
                  <Input 
                    placeholder="Cerca messaggi o file..." 
                    className="h-6 border-none bg-transparent focus-visible:ring-0 text-xs w-40 md:w-60"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                  <X className="w-4 h-4 cursor-pointer hover:text-foreground" onClick={() => { setIsSearchVisible(false); setSearchQuery(''); }} />
                </div>
              ) : (
                <Search className="w-5 h-5 hover:text-foreground cursor-pointer transition-colors" onClick={() => setIsSearchVisible(true)} />
              )}
              
              <NotificationsPopover />
              
              <Users className="w-5 h-5 hover:text-foreground cursor-pointer transition-colors lg:hidden" />
            </div>
          </div>

          {channelId && channelId !== 'default' ? (
            <>
              <MessageList messages={filteredMessages} />
              <div className="bg-background">
                <MessageInput onSendMessage={handleSendMessage} conversationHistory={messages} showAi={false} />
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground space-y-4">
              <div className="w-20 h-20 bg-muted rounded-3xl flex items-center justify-center">
                <Hash className="w-10 h-10 opacity-20" />
              </div>
              <div className="text-center px-4">
                <h2 className="text-xl font-bold text-foreground">Benvenuto in {currentServer?.name || "questo server"}!</h2>
                <p>Seleziona un canale dalla barra a sinistra per iniziare a chattare.</p>
              </div>
            </div>
          )}
        </div>

        <UserSidebar users={(allUsers as any) || []} />
      </div>
    </AppLayout>
  );
}
