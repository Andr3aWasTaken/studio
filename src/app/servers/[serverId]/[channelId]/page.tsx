
"use client"

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { UserSidebar } from '@/components/layout/UserSidebar';
import { MessageList, Message } from '@/components/chat/MessageList';
import { MessageInput } from '@/components/chat/MessageInput';
import { MOCK_SERVERS, CURRENT_USER } from '@/lib/mock-data';
import { Hash, Bell, Users, Search, HelpCircle } from 'lucide-react';

export default function ChannelPage() {
  const { serverId, channelId } = useParams();
  const router = useRouter();
  
  const server = MOCK_SERVERS.find(s => s.id === serverId);
  const channel = server?.channels.find(c => c.id === channelId);

  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (!server || !channel) {
      router.push('/');
      return;
    }

    // Load initial mock messages
    setMessages([
      {
        id: 'init-1',
        user: server.members[0],
        content: `Welcome to the beginning of the #${channel.name} channel!`,
        timestamp: new Date(Date.now() - 86400000)
      }
    ]);
  }, [serverId, channelId, server, channel, router]);

  const handleSendMessage = (content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      user: CURRENT_USER,
      content,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  if (!server || !channel) return null;

  return (
    <AppLayout server={server}>
      <div className="flex h-screen overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0">
          <div className="h-12 border-b border-border/50 px-4 flex items-center justify-between shadow-sm bg-background/80 backdrop-blur-sm z-10 shrink-0">
            <div className="flex items-center gap-2 font-bold">
              <Hash className="w-5 h-5 text-muted-foreground" />
              <span>{channel.name}</span>
            </div>
            
            <div className="flex items-center gap-4 text-muted-foreground">
              <Bell className="w-5 h-5 hover:text-foreground cursor-pointer transition-colors" />
              <Search className="w-5 h-5 hover:text-foreground cursor-pointer transition-colors" />
              <Users className="w-5 h-5 hover:text-foreground cursor-pointer transition-colors lg:hidden" />
              <HelpCircle className="w-5 h-5 hover:text-foreground cursor-pointer transition-colors" />
            </div>
          </div>

          <MessageList messages={messages} />
          
          <div className="bg-background">
            <MessageInput onSendMessage={handleSendMessage} conversationHistory={messages} />
          </div>
        </div>

        <UserSidebar users={server.members} />
      </div>
    </AppLayout>
  );
}
