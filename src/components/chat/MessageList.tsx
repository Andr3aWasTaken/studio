
"use client"

import React, { useState, useEffect, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { FileIcon } from 'lucide-react';
import { UserProfileDialog } from '@/components/user/UserProfileDialog';

export interface Message {
  id: string;
  user: {
    id: string;
    username: string;
    avatar: string;
    status?: string;
  };
  content: string;
  timestamp: any; // Can be Date or Firestore Timestamp
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'file';
}

interface MessageListProps {
  messages: Message[];
}

export function MessageList({ messages }: MessageListProps) {
  const [mounted, setMounted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const renderMedia = (message: Message) => {
    if (!message.mediaUrl) return null;

    if (message.mediaType === 'image') {
      return (
        <div className="mt-2 max-w-sm rounded-lg overflow-hidden border bg-muted shadow-sm">
          <img src={message.mediaUrl} alt="Allegato" className="w-full h-auto object-cover max-h-80" />
        </div>
      );
    }

    if (message.mediaType === 'video') {
      return (
        <div className="mt-2 max-w-sm rounded-lg overflow-hidden border bg-black shadow-sm">
          <video src={message.mediaUrl} controls className="w-full h-auto max-h-80" />
        </div>
      );
    }

    return (
      <div className="mt-2 flex items-center gap-2 p-3 bg-muted rounded-lg border max-w-xs shadow-sm">
        <FileIcon className="w-5 h-5 text-primary" />
        <span className="text-xs truncate">Allegato file</span>
      </div>
    );
  };

  const getMessageDate = (timestamp: any) => {
    if (!timestamp) return new Date();
    if (timestamp.toDate) return timestamp.toDate();
    if (timestamp instanceof Date) return timestamp;
    return new Date(timestamp);
  };

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth scroll-hide">
      {messages.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-4 opacity-60">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center animate-pulse">
            <span className="text-3xl">💬</span>
          </div>
          <div className="text-center">
            <p className="font-bold">Il Nexus è silenzioso...</p>
            <p className="text-sm">Inizia la conversazione scrivendo un messaggio!</p>
          </div>
        </div>
      )}
      {messages.map((message) => (
        <div key={message.id} className="group flex items-start gap-4 hover:bg-muted/30 -mx-4 px-4 py-1.5 transition-colors duration-200">
          <UserProfileDialog 
            userId={message.user.id} 
            trigger={
              <Avatar className="mt-1 w-10 h-10 rounded-lg shrink-0 cursor-pointer transition-transform active:scale-95 shadow-sm">
                <AvatarImage src={message.user.avatar} className="object-cover" />
                <AvatarFallback className="rounded-lg">{message.user.username[0]}</AvatarFallback>
              </Avatar>
            }
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <UserProfileDialog 
                userId={message.user.id} 
                trigger={
                  <span className="font-bold text-sm text-primary hover:underline cursor-pointer">
                    {message.user.username}
                  </span>
                }
              />
              <span className="text-[10px] text-muted-foreground font-medium">
                {mounted ? format(getMessageDate(message.timestamp), 'HH:mm') : '--:--'}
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
