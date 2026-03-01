
"use client"

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Loader2, Server } from 'lucide-react';
import { useUser, useFirestore } from '@/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';

export function CreateServerDialog() {
  const { user } = useUser();
  const db = useFirestore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [iconUrl, setIconUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db || !name.trim()) return;

    setIsLoading(true);
    try {
      const serverRef = doc(collection(db, 'servers'));
      const serverId = serverRef.id;
      
      await setDoc(serverRef, {
        id: serverId,
        name: name.trim(),
        iconUrl: iconUrl.trim() || `https://picsum.photos/seed/${serverId}/200/200`,
        ownerId: user.uid,
        createdAt: new Date().toISOString(),
      });

      // Creiamo un canale generale di default
      const channelRef = doc(collection(db, 'servers', serverId, 'channels'));
      await setDoc(channelRef, {
        id: channelRef.id,
        serverId: serverId,
        name: 'generale',
        type: 'text',
        createdAt: new Date().toISOString(),
      });

      toast({ title: "Server creato con successo!", description: "Benvenuto nel tuo nuovo spazio nel Nexus." });
      setOpen(false);
      setName('');
      setIconUrl('');
    } catch (error) {
      console.error(error);
      toast({ title: "Errore durante la creazione", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <button className="w-12 h-12 rounded-[24px] flex items-center justify-center transition-all duration-300 group bg-sidebar-accent hover:rounded-[16px] hover:bg-green-600 shadow-md">
              <Plus className="text-green-600 group-hover:text-white transition-all w-6 h-6" />
            </button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent side="right">Crea un Server</TooltipContent>
      </Tooltip>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl font-bold">
            <Server className="w-6 h-6 text-primary" />
            Personalizza il tuo server
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="serverName" className="text-xs uppercase font-bold text-muted-foreground">Nome del Server</Label>
            <Input 
              id="serverName" 
              className="h-11 rounded-lg bg-muted/30 focus-visible:ring-primary"
              placeholder="es. La mia community" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
            <p className="text-[10px] text-muted-foreground italic">
              Al momento della creazione, verrà creato automaticamente un canale <span className="font-bold">#generale</span>.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="iconUrl" className="text-xs uppercase font-bold text-muted-foreground">URL Icona (opzionale)</Label>
            <Input 
              id="iconUrl" 
              className="h-11 rounded-lg bg-muted/30 focus-visible:ring-primary"
              placeholder="https://immagine.jpg" 
              value={iconUrl}
              onChange={(e) => setIconUrl(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isLoading || !name.trim()} className="w-full h-11 font-bold shadow-lg shadow-primary/20">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Crea Server"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
