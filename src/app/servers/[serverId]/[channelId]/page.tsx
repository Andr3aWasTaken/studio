
"use client"

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { UserSidebar } from '@/components/layout/UserSidebar';
import { MessageList, Message } from '@/components/chat/MessageList';
import { MessageInput } from '@/components/chat/MessageInput';
import { useFirestore, useCollection, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, limit } from 'firebase/firestore';
import { Hash, Bell, Users, Search, HelpCircle, Volume2 } from 'lucide-react';

export default function ChannelPage() {
  const { serverId, channelId } = useParams();
  const router = useRouter();
  const db = useFirestore();
  const { user: currentUser } = useUser();
  
  const [messages, setMessages] = useState<Message[]>([]);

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

  useEffect(() => {
    if (serverId && servers && !currentServer) {
        // Se il server non esiste o non è caricato e abbiamo dati, forse redirect?
        // Per ora evitiamo redirect aggressivi per non rompere l'esperienza
    }
  }, [serverId, servers, currentServer]);

  const handleSendMessage = (content: string) => {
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
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  return (
    <AppLayout>
      <div className="flex h-screen overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0">
          <div className="h-12 border-b border-border/50 px-4 flex items-center justify-between shadow-sm bg-background/80 backdrop-blur-sm z-10 shrink-0">
            <div className="flex items-center gap-2 font-bold">
              {currentChannel?.type === 'voice' ? <Volume2 className="w-5 h-5 text-muted-foreground" /> : <Hash className="w-5 h-5 text-muted-foreground" />}
              <span>{currentChannel?.name || "Seleziona un canale"}</span>
            </div>
            
            <div className="flex items-center gap-4 text-muted-foreground">
              <Bell className="w-5 h-5 hover:text-foreground cursor-pointer transition-colors" />
              <Search className="w-5 h-5 hover:text-foreground cursor-pointer transition-colors" />
              <Users className="w-5 h-5 hover:text-foreground cursor-pointer transition-colors lg:hidden" />
              <HelpCircle className="w-5 h-5 hover:text-foreground cursor-pointer transition-colors" />
            </div>
          </div>

          {channelId && channelId !== 'default' ? (
            <>
              <MessageList messages={messages} />
              <div className="bg-background">
                <MessageInput onSendMessage={handleSendMessage} conversationHistory={messages} />
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground space-y-4">
              <div className="w-20 h-20 bg-muted rounded-3xl flex items-center justify-center">
                <Hash className="w-10 h-10 opacity-20" />
              </div>
              <div className="text-center">
                <h2 className="text-xl font-bold text-foreground">Benvenuto in {currentServer?.name || "questo server"}!</h2>
                <p>Seleziona un canale dalla barra a sinistra per iniziare a chattare.</p>
              </div>
            </div>
          )}
        </div>

        {/* UserSidebar per ora lo lasciamo vuoto o con mock se necessario */}
        <UserSidebar users={[]} />
      </div>
    </AppLayout>
  );
}
