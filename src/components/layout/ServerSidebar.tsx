
"use client"

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus, Compass, MessageSquare, Rss, PlusCircle } from 'lucide-react';
import { MOCK_SERVERS } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CreatePostDialog } from '@/components/feed/CreatePostDialog';

export function ServerSidebar() {
  const pathname = usePathname();

  return (
    <div className="w-[72px] bg-sidebar flex flex-col items-center py-3 space-y-4 shrink-0">
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Link 
              href="/"
              className={cn(
                "w-12 h-12 rounded-[24px] flex items-center justify-center transition-all duration-200 group bg-sidebar-accent hover:rounded-[16px] hover:bg-primary",
                pathname === '/' && "rounded-[16px] bg-primary"
              )}
            >
              <MessageSquare className="text-sidebar-foreground group-hover:text-white" />
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">Direct Messages</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Link 
              href="/feed"
              className={cn(
                "w-12 h-12 rounded-[24px] flex items-center justify-center transition-all duration-200 group bg-sidebar-accent hover:rounded-[16px] hover:bg-orange-500",
                pathname === '/feed' && "rounded-[16px] bg-orange-500"
              )}
            >
              <Rss className="text-sidebar-foreground group-hover:text-white" />
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">Global Feed</TooltipContent>
        </Tooltip>

        <div className="w-8 h-[2px] bg-sidebar-border rounded-full" />

        <Tooltip>
          <TooltipTrigger asChild>
            <div className="w-12 h-12">
              <CreatePostDialog trigger={
                <button className="w-12 h-12 rounded-[24px] flex items-center justify-center transition-all duration-200 group bg-sidebar-accent hover:rounded-[16px] hover:bg-primary text-sidebar-foreground hover:text-white">
                  <PlusCircle className="w-6 h-6" />
                </button>
              } />
            </div>
          </TooltipTrigger>
          <TooltipContent side="right">Create Post</TooltipContent>
        </Tooltip>

        <div className="w-8 h-[2px] bg-sidebar-border rounded-full" />

        {MOCK_SERVERS.map((server) => {
          const isActive = pathname.includes(`/servers/${server.id}`);
          return (
            <Tooltip key={server.id}>
              <TooltipTrigger asChild>
                <Link
                  href={`/servers/${server.id}/${server.channels[0].id}`}
                  className={cn(
                    "relative w-12 h-12 transition-all duration-200 group flex items-center justify-center",
                    "hover:rounded-[16px] rounded-[24px] overflow-hidden bg-sidebar-accent",
                    isActive && "rounded-[16px]"
                  )}
                >
                  <div 
                    className={cn(
                      "absolute -left-3 w-2 bg-white rounded-r-full transition-all duration-200",
                      isActive ? "h-10 -left-0" : "h-5 group-hover:-left-1"
                    )} 
                  />
                  <img 
                    src={server.icon} 
                    alt={server.name} 
                    className="w-full h-full object-cover" 
                  />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">{server.name}</TooltipContent>
            </Tooltip>
          );
        })}

        <Tooltip>
          <TooltipTrigger asChild>
            <button className="w-12 h-12 rounded-[24px] flex items-center justify-center transition-all duration-200 group bg-sidebar-accent hover:rounded-[16px] hover:bg-green-600">
              <Plus className="text-green-600 group-hover:text-white" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">Add a Server</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Link 
              href="/discover"
              className={cn(
                "w-12 h-12 rounded-[24px] flex items-center justify-center transition-all duration-200 group bg-sidebar-accent hover:rounded-[16px] hover:bg-primary",
                pathname === '/discover' && "rounded-[16px] bg-primary"
              )}
            >
              <Compass className="text-sidebar-foreground group-hover:text-white" />
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">Discover Servers</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
