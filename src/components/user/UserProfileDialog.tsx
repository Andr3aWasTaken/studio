
"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { doc, collection, addDoc } from 'firebase/firestore';
import { MessageCircle, UserPlus, ShieldCheck, Calendar, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

interface UserProfileDialogProps {
  userId: string;
  trigger?: React.ReactNode;
}

export function UserProfileDialog({ userId, trigger }: UserProfileDialogProps) {
  const router = useRouter();
  const db = useFirestore();
  const { user: currentUser } = useUser();
  const [isSendingRequest, setIsSendingRequest] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !userId) return null;
    return doc(db, 'users', userId);
  }, [db, userId]);

  const { data: profile, isLoading } = useDoc(userDocRef);

  const handleMessage = () => {
    router.push(`/dms/${userId}`);
  };

  const handleAddFriend = async () => {
    if (!currentUser || !db) {
      toast({ title: "Accedi per aggiungere amici", variant: "destructive" });
      return;
    }
    if (currentUser.uid === userId) {
      toast({ title: "Non puoi aggiungere te stesso!", variant: "destructive" });
      return;
    }

    setIsSendingRequest(true);
    try {
      await addDoc(collection(db, 'friendRequests'), {
        fromId: currentUser.uid,
        toId: userId,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
      toast({ title: "Richiesta di amicizia inviata!", description: "L'utente riceverà la tua notifica." });
    } catch (error) {
      console.error(error);
      toast({ title: "Errore nell'invio della richiesta", variant: "destructive" });
    } finally {
      setIsSendingRequest(false);
    }
  };

  const isSelf = currentUser?.uid === userId;

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden border-none shadow-2xl bg-card">
        {/* Titolo accessibile ma nascosto visivamente per non rompere il design dell'anteprima */}
        <DialogHeader className="sr-only">
          <DialogTitle>Profilo di {profile?.username || 'Utente'}</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="h-64 flex items-center justify-center bg-muted/20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="flex flex-col">
            {/* Header / Banner */}
            <div className="relative">
              <div className="h-24 bg-primary w-full overflow-hidden">
                {profile?.bannerUrl ? (
                  <img src={profile.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-primary to-accent opacity-50" />
                )}
              </div>
              <div className="absolute top-14 left-4 p-1 bg-card rounded-full shadow-lg">
                <Avatar className="w-20 h-20 border-4 border-card">
                  <AvatarImage src={profile?.profilePictureUrl} />
                  <AvatarFallback className="text-2xl">{profile?.username?.[0] || '?'}</AvatarFallback>
                </Avatar>
              </div>
            </div>

            {/* Content */}
            <div className="pt-12 px-6 pb-6 space-y-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-2xl flex items-center gap-2">
                    {profile?.username || "Utente Nexus"}
                    <span className="text-muted-foreground font-normal text-sm">#{userId.substring(0, 4)}</span>
                  </h4>
                  <Badge variant="secondary" className="bg-primary/10 text-primary border-none text-[10px] uppercase tracking-wider font-bold">
                    <ShieldCheck className="w-3 h-3 mr-1" />
                    Nexus Member
                  </Badge>
                </div>
              </div>

              <div className="h-px bg-border/50" />

              <div className="space-y-3">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Su di me</p>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {profile?.statusMessage || "Nessuna biografia disponibile."}
                  </p>
                </div>

                <div className="flex items-center gap-4 py-2 text-muted-foreground">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Membro dal {profile?.createdAt ? format(new Date(profile.createdAt), 'MMM yyyy', { locale: it }) : '...'}</span>
                  </div>
                </div>
              </div>

              {!isSelf && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Button 
                    onClick={handleMessage}
                    variant="default" 
                    className="gap-2 font-bold"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Messaggio
                  </Button>
                  <Button 
                    onClick={handleAddFriend}
                    variant="secondary" 
                    disabled={isSendingRequest}
                    className="gap-2 font-bold"
                  >
                    {isSendingRequest ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                    Amico
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
