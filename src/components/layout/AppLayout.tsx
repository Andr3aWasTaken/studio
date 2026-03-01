
"use client"

import React from 'react';
import { ServerSidebar } from './ServerSidebar';
import { ChannelSidebar } from './ChannelSidebar';
import { Server } from '@/lib/mock-data';

interface AppLayoutProps {
  children: React.ReactNode;
  server?: Server;
}

export function AppLayout({ children, server }: AppLayoutProps) {
  return (
    <div className="flex h-screen w-full">
      <ServerSidebar />
      <ChannelSidebar server={server} />
      <main className="flex-1 flex flex-col bg-background min-w-0">
        {children}
      </main>
    </div>
  );
}
