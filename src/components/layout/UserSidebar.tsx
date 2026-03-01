
"use client"

import React from 'react';
import { User } from '@/lib/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { UserProfileDialog } from '@/components/user/UserProfileDialog';

interface UserSidebarProps {
  users: any[];
}

export function UserSidebar({ users }: UserSidebarProps) {
  // Se gli utenti provengono dal database (Firestore), normalizziamo i dati
  const normalizedUsers = users.map(u => ({
    id: u.id,
    username: u.username || 'Utente',
    avatar: u.profilePictureUrl || `https://picsum.photos/seed/${u.id}/200/200`,
    status: 'online', // Simuletiamo lo stato online per gli utenti del DB per ora
    statusMessage: u.statusMessage || ''
  }));

  const onlineUsers = normalizedUsers.filter(u => u.status !== 'offline');
  const offlineUsers = normalizedUsers.filter(u => u.status === 'offline');

  return (
    <div className="w-60 bg-muted/50 hidden lg:flex flex-col border-l border-border/50 shrink-0">
      <div className="h-12 border-b border-border/50 px-4 flex items-center font-semibold text-sm">
        Membri — {normalizedUsers.length}
      </div>
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-6">
          {onlineUsers.length > 0 && (
            <div className="space-y-1">
              <h3 className="px-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">
                Online — {onlineUsers.length}
              </h3>
              {onlineUsers.map((user) => (
                <UserRow key={user.id} user={user} />
              ))}
            </div>
          )}

          {offlineUsers.length > 0 && (
            <div className="space-y-1">
              <h3 className="px-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">
                Offline — {offlineUsers.length}
              </h3>
              {offlineUsers.map((user) => (
                <UserRow key={user.id} user={user} />
              ))}
            </div>
          )}
          
          {normalizedUsers.length === 0 && (
            <p className="px-4 py-8 text-xs text-center text-muted-foreground italic">
              Nessun membro trovato.
            </p>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function UserRow({ user }: { user: any }) {
  return (
    <UserProfileDialog 
      userId={user.id} 
      trigger={
        <div className="flex items-center gap-3 px-2 py-1.5 rounded-md hover:bg-muted-foreground/10 cursor-pointer transition-colors group">
          <div className="relative">
            <Avatar className="w-8 h-8 opacity-90 group-hover:opacity-100 transition-opacity rounded-lg">
              <AvatarImage src={user.avatar} className="object-cover" />
              <AvatarFallback className="rounded-lg">{user.username[0]}</AvatarFallback>
            </Avatar>
            <div className={cn(
              "absolute -bottom-0.5 -right-0.5 w-3 h-3 border-2 border-background rounded-full",
              user.status === 'online' ? "bg-green-500" : user.status === 'idle' ? "bg-yellow-500" : user.status === 'dnd' ? "bg-red-500" : "bg-gray-400"
            )} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className={cn(
              "text-sm font-medium truncate",
              user.status === 'offline' ? "text-muted-foreground" : "text-foreground"
            )}>
              {user.username}
            </span>
            {user.statusMessage && (
              <span className="text-[10px] text-muted-foreground truncate italic">
                {user.statusMessage}
              </span>
            )}
          </div>
        </div>
      }
    />
  );
}
