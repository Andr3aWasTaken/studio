
"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Hash, Settings, LogOut, Plus, Volume2, Moon, Sun } from 'lucide-react';
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, setDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ServerSettingsDialog } from '@/components/server/ServerSettingsDialog';

export function ChannelSidebar() {
  const { serverId, channelId } = useParams();
  const { user } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Check initial theme
    const isDarkMode = document.documentElement.classList.contains('dark');
    setIsDark(isDarkMode);
  }, []);

  const toggleTheme = () => {
    const newMode = !isDark;
    setIsDark(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // Fetch Current Server Details
  const serversQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'servers'));
  }, [db]);
  const { data: servers } = useCollection(serversQuery);
  const currentServer = servers?.find(s => s.id === serverId);

  // Fetch Channels
  const channelsQuery = useMemoFirebase(() => {
    if (!db || !serverId) return null;
    return query(collection(db, 'servers', serverId as string, 'channels'), orderBy('createdAt', 'asc'));
  }, [db, serverId]);
  const { data: channels } = useCollection(channelsQuery);

  const isOwner = currentServer?.ownerId === user?.uid;

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <div className="w-60 bg-muted flex flex-col shrink-0 border-r border-border/50">
      <div className="h-12 px-4 flex items-center justify-between shadow-sm border-b border-border/50 font-bold text-foreground">
        <span className="truncate">{currentServer?.name || "NexusChat"}</span>
        <div className="flex items-center gap-1">
          {isOwner && <ServerSettingsDialog serverId={serverId as string} />}
          <button 
            onClick={toggleTheme}
            className="p-1 hover:bg-muted-foreground/10 rounded transition-colors text-muted-foreground hover:text-foreground"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-4">
          {serverId ? (
            <>
              <div className="space-y-1">
                <div className="flex items-center justify-between px-2 mb-1">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Canali di Testo
                  </p>
                  {isOwner && <AddChannelDialog serverId={serverId as string} type="text" />}
                </div>
                {channels?.filter(c => c.type === 'text').map((channel) => (
                  <Link
                    key={channel.id}
                    href={`/servers/${serverId}/${channel.id}`}
                    className={cn(
                      "flex items-center gap-2 px-2 py-1.5 rounded-md text-muted-foreground transition-colors group",
                      channelId === channel.id ? "bg-secondary text-secondary-foreground font-medium" : "hover:bg-muted-foreground/10 hover:text-foreground"
                    )}
                  >
                    <Hash className="w-4 h-4 opacity-70" />
                    <span className="truncate">{channel.name}</span>
                  </Link>
                ))}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between px-2 mb-1">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Canali Vocali
                  </p>
                  {isOwner && <AddChannelDialog serverId={serverId as string} type="voice" />}
                </div>
                {channels?.filter(c => c.type === 'voice').map((channel) => (
                  <div
                    key={channel.id}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md text-muted-foreground hover:bg-muted-foreground/10 hover:text-foreground cursor-pointer group"
                  >
                    <Volume2 className="w-4 h-4 opacity-70" />
                    <span className="truncate">{channel.name}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
             <p className="px-4 py-8 text-sm text-center text-muted-foreground italic">
               Seleziona un server o esplora il feed.
             </p>
          )}
        </div>
      </ScrollArea>

      <div className="p-2 bg-black/5 dark:bg-white/5 flex items-center gap-2 border-t border-border/50">
        <div className="relative">
          <Avatar className="w-8 h-8">
            <AvatarImage src={user?.photoURL || ''} />
            <AvatarFallback>{user?.displayName ? user.displayName[0] : 'U'}</AvatarFallback>
          </Avatar>
          <div className="absolute bottom-0 right-0 w-3 h-3 border-2 border-muted rounded-full bg-green-500" />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-xs font-bold truncate">{user?.displayName || "Utente Nexus"}</span>
          <span className="text-[10px] text-muted-foreground truncate italic">Online</span>
        </div>
        <div className="flex items-center gap-1">
          <Link href="/profile" className="p-1.5 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-foreground">
            <Settings className="w-4 h-4" />
          </Link>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button onClick={handleLogout} className="p-1.5 hover:bg-destructive/10 rounded-md transition-colors text-muted-foreground hover:text-destructive">
                  <LogOut className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Logout</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
}

function AddChannelDialog({ serverId, type: initialType }: { serverId: string, type: 'text' | 'voice' }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState(initialType);
  const [loading, setLoading] = useState(false);
  const db = useFirestore();

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !db) return;
    setLoading(true);
    try {
      const colRef = collection(db, 'servers', serverId, 'channels');
      const docRef = doc(colRef);
      await setDoc(docRef, {
        id: docRef.id,
        serverId,
        name: name.trim().toLowerCase().replace(/\s+/g, '-'),
        type,
        createdAt: new Date().toISOString()
      });
      toast({ title: "Canale creato!" });
      setOpen(false);
      setName('');
    } catch (e) {
      toast({ title: "Errore", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="hover:text-foreground transition-colors">
          <Plus className="w-4 h-4" />
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Crea Canale</DialogTitle></DialogHeader>
        <form onSubmit={handleAdd} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Nome Canale</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="nuovo-canale" required />
          </div>
          <div className="space-y-2">
            <Label>Tipo</Label>
            <Select value={type} onValueChange={(v: any) => setType(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="text">Testo</SelectItem>
                <SelectItem value="voice">Voce</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading}>Crea</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
