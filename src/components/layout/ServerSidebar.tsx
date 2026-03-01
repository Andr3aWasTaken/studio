
"use client"

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, MessageSquare, Rss, PlusCircle, Plus } from 'lucide-react';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CreateServerDialog } from '@/components/server/CreateServerDialog';

export function ServerSidebar() {
  const pathname = usePathname();
  const db = useFirestore();
  const { user } = useUser();

  const serversQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'servers'));
  }, [db]);

  const { data: servers } = useCollection(serversQuery);

  return (
    <div className="w-[72px] bg-sidebar flex flex-col items-center py-3 space-y-4 shrink-0">
      <TooltipProvider delayDuration={0}>
        <div className="flex flex-col items-center space-y-4">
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
            <TooltipContent side="right">Messaggi Diretti</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Link 
                href="/feed"
                className={cn(
                  "w-12 h-12 rounded-[24px] flex items-center justify-center transition-all duration-200 group bg-sidebar-accent hover:rounded-[16px] hover:bg-primary",
                  pathname === '/feed' && "rounded-[16px] bg-primary"
                )}
              >
                <Rss className="text-sidebar-foreground group-hover:text-white" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right">Feed Globale</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Link 
                href="/feed/new"
                className={cn(
                  "w-12 h-12 rounded-[24px] flex items-center justify-center transition-all duration-200 group bg-primary/20 hover:rounded-[16px] hover:bg-primary text-primary hover:text-white",
                  pathname === '/feed/new' && "rounded-[16px] bg-primary text-white"
                )}
              >
                <PlusCircle className="w-6 h-6" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right">Crea Post</TooltipContent>
          </Tooltip>
        </div>

        <div className="w-8 h-[2px] bg-sidebar-border rounded-full" />

        <div className="flex flex-col items-center space-y-4">
          {servers?.map((server) => {
            const isActive = pathname.includes(`/servers/${server.id}`);
            return (
              <Tooltip key={server.id}>
                <TooltipTrigger asChild>
                  <Link
                    href={`/servers/${server.id}/default`}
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
                    {server.iconUrl ? (
                      <img src={server.iconUrl} alt={server.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-bold">
                        {server.name[0]}
                      </div>
                    )}
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right">{server.name}</TooltipContent>
              </Tooltip>
            );
          })}

          <CreateServerDialog />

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
            <TooltipContent side="right">Scopri Server</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </div>
  );
}
