
"use client"

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { MessageList, Message } from '@/components/chat/MessageList';
import { MessageInput } from '@/components/chat/MessageInput';
import { MOCK_USERS, CURRENT_USER } from '@/lib/mock-data';
import { AtSign, Phone, Video, Search, UserPlus } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function DMPage() {
  const { userId } = useParams();
  const router = useRouter();
  
  const otherUser = MOCK_USERS.find(u => u.id === userId);

  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (!otherUser) {
      router.push('/');
      return;
    }

    setMessages([
      {
        id: 'dm-init',
        user: otherUser,
        content: `Ehilà ${CURRENT_USER.username}! Questo è l'inizio della nostra conversazione privata.`,
        timestamp: new Date(Date.now() - 4000000)
      }
    ]);
  }, [userId, otherUser, router]);

  const handleSendMessage = (content: string, media?: { url: string, type: 'image' | 'video' | 'file' }) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      user: CURRENT_USER,
      content,
      timestamp: new Date(),
      mediaUrl: media?.url,
      mediaType: media?.type
    };
    setMessages(prev => [...prev, newMessage]);
  };

  if (!otherUser) return null;

  return (
    <AppLayout>
      <div className="h-12 border-b border-border/50 px-4 flex items-center justify-between shadow-sm bg-background/80 backdrop-blur-sm z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar className="w-6 h-6">
              <AvatarImage src={otherUser.avatar} />
              <AvatarFallback>{otherUser.username[0]}</AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-2 border-background rounded-full bg-green-500" />
          </div>
          <span className="font-bold">{otherUser.username}</span>
        </div>
        
        <div className="flex items-center gap-4 text-muted-foreground">
          <Phone className="w-5 h-5 hover:text-foreground cursor-pointer" />
          <Video className="w-5 h-5 hover:text-foreground cursor-pointer" />
          <UserPlus className="w-5 h-5 hover:text-foreground cursor-pointer" />
          <div className="w-px h-6 bg-border mx-1" />
          <Search className="w-5 h-5 hover:text-foreground cursor-pointer" />
        </div>
      </div>

      <MessageList messages={messages} />
      
      <div className="bg-background">
        <MessageInput onSendMessage={handleSendMessage} conversationHistory={messages} />
      </div>
    </AppLayout>
  );
}
