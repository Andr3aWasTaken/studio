
"use client"

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { MessageList, Message } from '@/components/chat/MessageList';
import { MessageInput } from '@/components/chat/MessageInput';
import { CURRENT_USER } from '@/lib/mock-data';
import { UserCircle } from 'lucide-react';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    // Initialize welcome message only on client to avoid hydration mismatch
    setMessages([
      {
        id: 'm1',
        user: { id: 'bot', username: 'NexusBot', avatar: 'https://picsum.photos/seed/bot/200/200', status: 'online' },
        content: "Welcome to NexusChat! This is your home base for Direct Messages. Click on a friend in the sidebar to start chatting, or explore servers on the left.",
        timestamp: new Date(Date.now() - 3600000)
      }
    ]);
  }, []);

  const handleSendMessage = (content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      user: CURRENT_USER,
      content,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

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
