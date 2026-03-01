
"use client"

import React, { useState, useEffect } from 'react';
import { User } from '@/lib/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format } from 'date-fns';

export interface Message {
  id: string;
  user: User;
  content: string;
  timestamp: Date;
}

interface MessageListProps {
  messages: Message[];
}

export function MessageList({ messages }: MessageListProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-2 opacity-60">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
            <span className="text-2xl">💬</span>
          </div>
          <p>No messages yet. Start the conversation!</p>
        </div>
      )}
      {messages.map((message) => (
        <div key={message.id} className="group flex items-start gap-4 hover:bg-muted/30 -mx-4 px-4 py-1 transition-colors">
          <Avatar className="mt-1 w-10 h-10 rounded-lg">
            <AvatarImage src={message.user.avatar} />
            <AvatarFallback>{message.user.username[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-primary hover:underline cursor-pointer">
                {message.user.username}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {mounted ? format(new Date(message.timestamp), 'HH:mm') : '--:--'}
              </span>
            </div>
            <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
              {message.content}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
