
"use client"

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { MessageList, Message } from '@/components/chat/MessageList';
import { MessageInput } from '@/components/chat/MessageInput';
import { CURRENT_USER } from '@/lib/mock-data';
import { useUser } from '@/firebase';
import { UserCircle, Loader2 } from 'lucide-react';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    // Initialize welcome message only on client to avoid hydration mismatch
    setMessages([
      {
        id: 'm1',
        user: { id: 'bot', username: 'NexusBot', avatar: 'https://picsum.photos/seed/bot/200/200', status: 'online' },
        content: "Welcome to NexusChat! This is your base for Direct Messages. Click on a friend in the sidebar to start chatting, or explore the servers on the left.",
        timestamp: new Date(Date.now() - 3600000)
      }
    ]);
  }, []);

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

  if (isUserLoading || !user) {
    return (
      <div className="h-screen w-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AppLayout>
      <div className="h-12 border-b border-border/50 px-4 flex items-center gap-2 shadow-sm bg-background/80 backdrop-blur-sm z-10 font-bold">
        <UserCircle className="w-5 h-5 text-muted-foreground" />
        <span>Friends & Direct Messages</span>
      </div>
      
      <MessageList messages={messages} />
      
      <div className="bg-background">
        <MessageInput onSendMessage={handleSendMessage} conversationHistory={messages} />
      </div>
    </AppLayout>
  );
}
