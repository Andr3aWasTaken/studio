
"use client"

import React, { useState, useEffect } from 'react';
import { User } from '@/lib/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { FileIcon, PlayCircle } from 'lucide-react';
import { UserProfileDialog } from '@/components/user/UserProfileDialog';

export interface Message {
  id: string;
  user: User;
  content: string;
  timestamp: Date;
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'file';
}

interface MessageListProps {
  messages: Message[];
}

export function MessageList({ messages }: MessageListProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const renderMedia = (message: Message) => {
    if (!message.mediaUrl) return null;

    if (message.mediaType === 'image') {
      return (
        <div className="mt-2 max-w-sm rounded-lg overflow-hidden border bg-muted">
          <img src={message.mediaUrl} alt="Allegato" className="w-full h-auto object-cover max-h-80" />
        </div>
      );
    }

    if (message.mediaType === 'video') {
      return (
        <div className="mt-2 max-w-sm rounded-lg overflow-hidden border bg-black">
          <video src={message.mediaUrl} controls className="w-full h-auto max-h-80" />
        </div>
      );
    }

    return (
      <div className="mt-2 flex items-center gap-2 p-3 bg-muted rounded-lg border max-w-xs">
        <FileIcon className="w-5 h-5 text-primary" />
        <span className="text-xs truncate">Allegato file</span>
      </div>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-hide">
      {messages.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-2 opacity-60">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
            <span className="text-2xl">💬</span>
          </div>
          <p>Nessun messaggio. Inizia la conversazione!</p>
        </div>
      )}
      {messages.map((message) => (
        <div key={message.id} className="group flex items-start gap-4 hover:bg-muted/30 -mx-4 px-4 py-1 transition-colors">
          <UserProfileDialog 
            userId={message.user.id} 
            trigger={
              <Avatar className="mt-1 w-10 h-10 rounded-lg shrink-0 cursor-pointer transition-transform active:scale-95">
                <AvatarImage src={message.user.avatar} />
                <AvatarFallback>{message.user.username[0]}</AvatarFallback>
              </Avatar>
            }
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <UserProfileDialog 
                userId={message.user.id} 
                trigger={
                  <span className="font-bold text-primary hover:underline cursor-pointer">
                    {message.user.username}
                  </span>
                }
              />
              <span className="text-[10px] text-muted-foreground">
                {mounted ? format(new Date(message.timestamp), 'HH:mm') : '--:--'}
              </span>
            </div>
            {message.content && (
              <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed break-words">
                {message.content}
              </p>
            )}
            {renderMedia(message)}
          </div>
        </div>
      ))}
    </div>
  );
}
