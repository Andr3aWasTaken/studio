
"use client"

import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { UserSidebar } from '@/components/layout/UserSidebar';
import { MessageList, Message } from '@/components/chat/MessageList';
import { MessageInput } from '@/components/chat/MessageInput';
import { useFirestore, useCollection, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Hash, Bell, Users, Search, Volume2, X, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { NotificationsPopover } from '@/components/chat/NotificationsPopover';

export default function ChannelPage() {
  const { serverId, channelId } = useParams();
  const router = useRouter();
  const db = useFirestore();
  const { user: currentUser } = useUser();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);

  // Fetch Current Server
  const serverDocRef = useMemoFirebase(() => {
    if (!db || !serverId) return null;
    return doc(db, 'servers', serverId as string);
  }, [db, serverId]);

  // Fetch Channels
  const channelsQuery = useMemoFirebase(() => {
    if (!db || !serverId) return null;
    return query(collection(db, 'servers', serverId as string, 'channels'), orderBy('createdAt', 'asc'));
  }, [db, serverId]);
  const { data: channels } = useCollection(channelsQuery);
  const currentChannel = channels?.find(c => c.id === channelId);

  // Real-time Messages from Firestore
  const messagesQuery = useMemoFirebase(() => {
    if (!db || !serverId || !channelId || channelId === 'default') return null;
    return query(
      collection(db, 'servers', serverId as string, 'channels', channelId as string, 'messages'),
      orderBy('timestamp', 'asc')
    );
  }, [db, serverId, channelId]);
  const { data: firestoreMessages, isLoading: isMessagesLoading } = useCollection(messagesQuery);

  // All Users for Sidebar
  const usersQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'users'));
  }, [db]);
  const { data: allUsers } = useCollection(usersQuery);

  const handleSendMessage = async (content: string, media?: { url: string, type: 'image' | 'video' | 'file' }) => {
    if (!currentUser || !db || !serverId || !channelId) return;

    const messagesCol = collection(db, 'servers', serverId as string, 'channels', channelId as string, 'messages');
    const newMessageRef = doc(messagesCol);

    const messageData = {
      id: newMessageRef.id,
      user: {
        id: currentUser.uid,
        username: currentUser.displayName || 'Utente Nexus',
        avatar: currentUser.photoURL || `https://picsum.photos/seed/${currentUser.uid}/200/200`,
      },
      content,
      timestamp: serverTimestamp(),
      mediaUrl: media?.url || null,
      mediaType: media?.type || null,
    };

    // Use setDoc for persistence
    setDoc(newMessageRef, messageData).catch(console.error);
  };

  const filteredMessages = useMemo(() => {
    const msgs = firestoreMessages || [];
    if (!searchQuery.trim()) return msgs;
    return msgs.filter(m => 
      m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.user.username.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [firestoreMessages, searchQuery]);

  return (
    <AppLayout>
      <div className="flex h-screen overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0 bg-background">
          <div className="h-12 border-b border-border/50 px-4 flex items-center justify-between shadow-sm bg-background/80 backdrop-blur-sm z-10 shrink-0">
            <div className="flex items-center gap-2 font-bold min-w-0">
              {currentChannel?.type === 'voice' ? <Volume2 className="w-4 h-4 text-muted-foreground" /> : <Hash className="w-4 h-4 text-muted-foreground" />}
              <span className="truncate">{currentChannel?.name || "Seleziona un canale"}</span>
            </div>
            
            <div className="flex items-center gap-4 text-muted-foreground">
              {isSearchVisible ? (
                <div className="flex items-center bg-muted/50 rounded-lg px-2 h-8 animate-in slide-in-from-right-2 border">
                  <Search className="w-3.5 h-3.5 mr-2 text-primary/70" />
                  <Input 
                    placeholder="Cerca nel canale..." 
                    className="h-6 border-none bg-transparent focus-visible:ring-0 text-xs w-32 md:w-56"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                  <X className="w-3.5 h-3.5 cursor-pointer hover:text-foreground transition-colors" onClick={() => { setIsSearchVisible(false); setSearchQuery(''); }} />
                </div>
              ) : (
                <Search className="w-5 h-5 hover:text-primary cursor-pointer transition-colors" onClick={() => setIsSearchVisible(true)} />
              )}
              
              <NotificationsPopover />
              
              <Users className="w-5 h-5 hover:text-primary cursor-pointer transition-colors lg:hidden" />
            </div>
          </div>

          {channelId && channelId !== 'default' ? (
            <>
              {isMessagesLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                  <Loader2 className="w-8 h-8 animate-spin text-primary mb-2" />
                  <p className="text-sm font-medium">Caricamento messaggi...</p>
                </div>
              ) : (
                <MessageList messages={filteredMessages} />
              )}
              <div className="bg-background">
                <MessageInput onSendMessage={handleSendMessage} conversationHistory={firestoreMessages || []} showAi={false} />
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground space-y-4 bg-muted/5">
              <div className="w-24 h-24 bg-primary/5 rounded-[2rem] flex items-center justify-center border border-dashed border-primary/20">
                <Hash className="w-12 h-12 text-primary opacity-30" />
              </div>
              <div className="text-center px-8 max-w-sm">
                <h2 className="text-2xl font-bold text-foreground mb-2">Benvenuto nel Nexus!</h2>
                <p className="text-sm leading-relaxed">Seleziona un canale dalla barra a sinistra per iniziare a comunicare con la tua community.</p>
              </div>
            </div>
          )}
        </div>

        <UserSidebar users={(allUsers as any) || []} />
      </div>
    </AppLayout>
  );
}
