
"use client"

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Settings, Plus, Trash2, Shield } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

export function ServerSettingsDialog({ serverId }: { serverId: string }) {
  const [open, setOpen] = useState(false);
  const db = useFirestore();

  const rolesQuery = useMemoFirebase(() => {
    if (!db || !serverId) return null;
    return query(collection(db, 'servers', serverId, 'roles'), orderBy('createdAt', 'asc'));
  }, [db, serverId]);
  
  const { data: roles } = useCollection(rolesQuery);

  const [roleName, setRoleName] = useState('');
  const [roleColor, setRoleColor] = useState('#3b82f6');
  const [loading, setLoading] = useState(false);

  const handleAddRole = async () => {
    if (!roleName.trim() || !db) return;
    setLoading(true);
    try {
      const roleRef = doc(collection(db, 'servers', serverId, 'roles'));
      await setDoc(roleRef, {
        id: roleRef.id,
        serverId,
        name: roleName.trim(),
        color: roleColor,
        permissions: [],
        createdAt: new Date().toISOString()
      });
      setRoleName('');
      toast({ title: "Ruolo aggiunto!" });
    } catch (e) {
      toast({ title: "Errore", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRole = async (id: string) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'servers', serverId, 'roles', id));
      toast({ title: "Ruolo rimosso" });
    } catch (e) {
      toast({ title: "Errore", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="p-1 hover:bg-muted-foreground/10 rounded transition-colors text-muted-foreground hover:text-foreground">
          <Settings className="w-4 h-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Impostazioni Ruoli Server
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden flex flex-col py-4 space-y-6">
          <div className="space-y-4 border p-4 rounded-xl bg-muted/30">
            <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Crea nuovo ruolo</p>
            <div className="flex items-end gap-3">
              <div className="flex-1 space-y-2">
                <Label>Nome Ruolo</Label>
                <Input value={roleName} onChange={e => setRoleName(e.target.value)} placeholder="Moderatore, VIP..." />
              </div>
              <div className="space-y-2">
                <Label>Colore</Label>
                <Input type="color" value={roleColor} onChange={e => setRoleColor(e.target.value)} className="w-20 p-1" />
              </div>
              <Button onClick={handleAddRole} disabled={loading || !roleName.trim()}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex-1 flex flex-col space-y-2 overflow-hidden">
            <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Ruoli esistenti ({roles?.length || 0})</p>
            <ScrollArea className="flex-1 border rounded-xl p-2 bg-background">
              <div className="space-y-2">
                {roles?.map(role => (
                  <div key={role.id} className="flex items-center justify-between p-3 rounded-lg border bg-muted/10">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: role.color }} />
                      <span className="font-medium">{role.name}</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteRole(role.id)} className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {(!roles || roles.length === 0) && (
                  <p className="text-center py-10 text-muted-foreground text-sm italic">Nessun ruolo creato.</p>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
