
"use client"

import React, { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Bell, MessageSquare, AtSign, Server, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface Notification {
  id: string;
  type: 'mention' | 'message' | 'server';
  content: string;
  sender: string;
  timestamp: string;
  read: boolean;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    type: 'mention',
    content: 'ti ha menzionato in #generale',
    sender: 'Sarah',
    timestamp: '2 min fa',
    read: false,
  },
  {
    id: '2',
    type: 'message',
    content: 'ti ha inviato un messaggio privato',
    sender: 'Mike',
    timestamp: '15 min fa',
    read: false,
  },
  {
    id: '3',
    type: 'server',
    content: 'Nuovo annuncio nel server "Nexus Core"',
    sender: 'Sistema',
    timestamp: '1 ora fa',
    read: true,
  }
];

export function NotificationsPopover() {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'mention': return <AtSign className="w-4 h-4 text-orange-500" />;
      case 'message': return <MessageSquare className="w-4 h-4 text-blue-500" />;
      case 'server': return <Server className="w-4 h-4 text-primary" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <div className="relative cursor-pointer hover:text-foreground transition-colors">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 w-4 h-4 p-0 flex items-center justify-center bg-destructive text-[10px] border-2 border-background">
              {unreadCount}
            </Badge>
          )}
        </div>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 shadow-2xl border-none">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-bold text-sm">Notifiche</h3>
          <Button variant="ghost" size="sm" className="h-8 text-[11px] px-2 gap-1" onClick={markAllAsRead}>
            <Check className="w-3 h-3" />
            Segna come lette
          </Button>
        </div>
        <ScrollArea className="h-[350px]">
          {notifications.length > 0 ? (
            <div className="flex flex-col">
              {notifications.map((n) => (
                <div 
                  key={n.id} 
                  className={cn(
                    "p-4 flex gap-3 hover:bg-muted/50 transition-colors cursor-pointer border-b last:border-0",
                    !n.read && "bg-primary/5"
                  )}
                >
                  <div className="mt-1">{getIcon(n.type)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs">
                      <span className="font-bold">{n.sender}</span> {n.content}
                    </p>
                    <span className="text-[10px] text-muted-foreground mt-1 block">{n.timestamp}</span>
                  </div>
                  {!n.read && <div className="w-2 h-2 rounded-full bg-primary mt-2" />}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Bell className="w-8 h-8 opacity-20 mb-2" />
              <p className="text-sm italic">Nessuna nuova notifica</p>
            </div>
          )}
        </ScrollArea>
        <div className="p-2 bg-muted/30 border-t">
          <Button variant="ghost" className="w-full text-xs h-8 text-primary font-bold">
            Vedi tutte le notifiche
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
