
"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Hash, Settings, LogOut, Plus, Volume2, Moon, Sun, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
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

  const serversQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'servers'));
  }, [db]);
  const { data: servers } = useCollection(serversQuery);
  const currentServer = servers?.find(s => s.id === serverId);

  const channelsQuery = useMemoFirebase(() => {
    if (!db || !serverId) return null;
    return query(collection(db, 'servers', serverId as string, 'channels'), orderBy('createdAt', 'asc'));
  }, [db, serverId]);
  const { data: channels } = useCollection(channelsQuery);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);
  const { data: profileData } = useDoc(userDocRef);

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
            className="p-1.5 hover:bg-primary/10 rounded-lg transition-all text-muted-foreground hover:text-primary active:scale-90"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-5">
          {serverId ? (
            <>
              <div className="space-y-1">
                <div className="flex items-center justify-between px-2 mb-2">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    Canali di Testo
                  </p>
                  {isOwner && <AddChannelDialog serverId={serverId as string} type="text" />}
                </div>
                {channels?.filter(c => c.type === 'text').map((channel) => (
                  <Link
                    key={channel.id}
                    href={`/servers/${serverId}/${channel.id}`}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-lg text-muted-foreground transition-all group",
                      channelId === channel.id ? "bg-primary/10 text-primary font-bold shadow-sm" : "hover:bg-primary/5 hover:text-primary"
                    )}
                  >
                    <Hash className="w-4 h-4 opacity-70 group-hover:opacity-100" />
                    <span className="truncate text-sm">{channel.name}</span>
                  </Link>
                ))}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between px-2 mb-2">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    Canali Vocali
                  </p>
                  {isOwner && <AddChannelDialog serverId={serverId as string} type="voice" />}
                </div>
                {channels?.filter(c => c.type === 'voice').map((channel) => (
                  <div
                    key={channel.id}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-muted-foreground hover:bg-primary/5 hover:text-primary cursor-pointer transition-all group"
                  >
                    <Volume2 className="w-4 h-4 opacity-70 group-hover:opacity-100" />
                    <span className="truncate text-sm">{channel.name}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
             <div className="py-20 text-center space-y-4">
               <div className="w-12 h-12 bg-muted-foreground/10 rounded-2xl flex items-center justify-center mx-auto opacity-20">
                 <Hash className="w-6 h-6" />
               </div>
               <p className="px-4 text-xs text-muted-foreground italic leading-relaxed">
                 Seleziona un server per vedere i canali o esplora il feed globale.
               </p>
             </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-2 bg-black/5 dark:bg-white/5 flex items-center gap-2 border-t border-border/50">
        <Popover>
          <PopoverTrigger asChild>
            <div className="flex items-center gap-2 flex-1 cursor-pointer hover:bg-primary/10 p-1.5 rounded-lg transition-all min-w-0 group">
              <div className="relative shrink-0">
                <Avatar className="w-8 h-8 rounded-lg shadow-sm border border-border/50">
                  <AvatarImage src={profileData?.profilePictureUrl || user?.photoURL || ''} className="object-cover" />
                  <AvatarFallback className="rounded-lg">{profileData?.username ? profileData.username[0] : user?.displayName ? user.displayName[0] : 'U'}</AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 border-2 border-muted rounded-full bg-green-500 shadow-sm" />
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-xs font-bold truncate group-hover:text-primary">{profileData?.username || user?.displayName || "Utente Nexus"}</span>
                <span className="text-[9px] text-muted-foreground truncate uppercase font-bold tracking-tighter opacity-70">Online</span>
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent side="top" align="start" className="w-72 p-0 overflow-hidden border-none shadow-2xl bg-card">
            <div className="relative">
              <div className="h-20 bg-primary w-full overflow-hidden">
                {profileData?.bannerUrl && (
                  <img src={profileData.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
                )}
                {!profileData?.bannerUrl && (
                  <div className="w-full h-full bg-gradient-to-br from-primary to-accent opacity-60" />
                )}
              </div>
              <div className="absolute top-12 left-4 p-1 bg-card rounded-[1.2rem] shadow-xl">
                <Avatar className="w-16 h-16 border-2 border-card rounded-xl">
                  <AvatarImage src={profileData?.profilePictureUrl || user?.photoURL || ''} className="object-cover" />
                  <AvatarFallback className="rounded-xl">{profileData?.username ? profileData.username[0] : 'U'}</AvatarFallback>
                </Avatar>
              </div>
            </div>
            <div className="pt-10 px-4 pb-4 space-y-3">
              <div className="space-y-1">
                <h4 className="font-bold text-lg flex items-center gap-2">
                  {profileData?.username || user?.displayName || "Utente Nexus"}
                  <span className="text-muted-foreground font-normal text-xs">#{user?.uid.substring(0, 4)}</span>
                </h4>
                <div className="flex items-center gap-2 text-[10px] bg-primary/10 px-2 py-0.5 rounded-md uppercase font-bold text-primary w-fit">
                  <ShieldCheck className="w-3 h-3" />
                  Membro Nexus
                </div>
              </div>
              <div className="h-px bg-border/30" />
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Su di me</p>
                <p className="text-xs text-foreground/80 line-clamp-3 leading-relaxed italic">
                  {profileData?.statusMessage || "Nessuna biografia impostata."}
                </p>
              </div>
              <div className="pt-2 flex flex-col gap-2">
                <Button asChild size="sm" variant="secondary" className="w-full h-8 text-xs font-bold rounded-lg shadow-sm">
                  <Link href="/profile">
                    <Settings className="w-3 h-3 mr-2" />
                    Modifica Profilo
                  </Link>
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <div className="flex items-center gap-1">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button onClick={handleLogout} className="p-2 hover:bg-destructive/10 rounded-lg transition-all text-muted-foreground hover:text-destructive active:scale-90">
                  <LogOut className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">Logout</TooltipContent>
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
      toast({ title: "Canale creato con successo!" });
      setOpen(false);
      setName('');
    } catch (e) {
      toast({ title: "Errore durante la creazione", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="hover:text-primary transition-colors p-0.5 rounded bg-transparent active:scale-90">
          <Plus className="w-4 h-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="rounded-xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            Crea nuovo canale
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleAdd} className="space-y-5 py-4">
          <div className="space-y-2">
            <Label htmlFor="channelName" className="text-xs uppercase font-bold text-muted-foreground">Nome Canale</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold opacity-50">#</span>
              <Input 
                id="channelName"
                className="pl-7 h-11 rounded-lg bg-muted/30 focus-visible:ring-primary"
                value={name} 
                onChange={e => setName(e.target.value)} 
                placeholder="es. generale-chat" 
                required 
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs uppercase font-bold text-muted-foreground">Tipo di canale</Label>
            <Select value={type} onValueChange={(v: any) => setType(v)}>
              <SelectTrigger className="h-11 rounded-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-lg shadow-xl border-none">
                <SelectItem value="text" className="rounded-md">Testo — Chatta via messaggi</SelectItem>
                <SelectItem value="voice" className="rounded-md">Voce — Parla con la community</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading} className="w-full h-11 font-bold shadow-lg shadow-primary/20">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Crea Canale"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
