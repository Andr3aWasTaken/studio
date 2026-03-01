
"use client"

import React from 'react';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { Hash, Settings, UserCircle, MessageCircle } from 'lucide-react';
import { MOCK_SERVERS, MOCK_USERS, CURRENT_USER, Server } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ChannelSidebarProps {
  server?: Server;
}

export function ChannelSidebar({ server }: ChannelSidebarProps) {
  const pathname = usePathname();
  const { channelId, userId } = useParams();

  const isDMs = pathname === '/' || pathname.startsWith('/dms');

  return (
    <div className="w-60 bg-muted flex flex-col shrink-0 border-r border-border/50">
      <div className="h-12 px-4 flex items-center shadow-sm border-b border-border/50 font-bold text-foreground">
        {server ? server.name : "NexusChat"}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-4">
          {server ? (
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                Text Channels
              </p>
              {server.channels.map((channel) => {
                const isActive = channelId === channel.id;
                return (
                  <Link
                    key={channel.id}
                    href={`/servers/${server.id}/${channel.id}`}
                    className={cn(
                      "flex items-center gap-2 px-2 py-1.5 rounded-md text-muted-foreground transition-colors group",
                      isActive ? "bg-secondary text-secondary-foreground font-medium" : "hover:bg-muted-foreground/10 hover:text-foreground"
                    )}
                  >
                    <Hash className="w-4 h-4 opacity-70" />
                    <span className="truncate">{channel.name}</span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                Direct Messages
              </p>
              {MOCK_USERS.filter(u => u.id !== CURRENT_USER.id).map((u) => {
                const isActive = userId === u.id;
                return (
                  <Link
                    key={u.id}
                    href={`/dms/${u.id}`}
                    className={cn(
                      "flex items-center gap-3 px-2 py-1.5 rounded-md text-muted-foreground transition-colors group",
                      isActive ? "bg-secondary text-secondary-foreground font-medium" : "hover:bg-muted-foreground/10 hover:text-foreground"
                    )}
                  >
                    <div className="relative">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={u.avatar} />
                        <AvatarFallback>{u.username[0]}</AvatarFallback>
                      </Avatar>
                      <div className={cn(
                        "absolute bottom-0 right-0 w-3 h-3 border-2 border-muted rounded-full",
                        u.status === 'online' ? "bg-green-500" : u.status === 'idle' ? "bg-yellow-500" : "bg-gray-400"
                      )} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="truncate leading-tight text-sm">{u.username}</span>
                      {u.statusMessage && <span className="text-[10px] truncate opacity-60 font-normal">{u.statusMessage}</span>}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-2 bg-black/5 flex items-center gap-2 border-t border-border/50">
        <div className="relative">
          <Avatar className="w-8 h-8">
            <AvatarImage src={CURRENT_USER.avatar} />
            <AvatarFallback>ME</AvatarFallback>
          </Avatar>
          <div className="absolute bottom-0 right-0 w-3 h-3 border-2 border-muted rounded-full bg-green-500" />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-xs font-bold truncate">{CURRENT_USER.username}</span>
          <span className="text-[10px] text-muted-foreground truncate">#0001</span>
        </div>
        <Link href="/profile" className="p-1.5 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-foreground">
          <Settings className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
