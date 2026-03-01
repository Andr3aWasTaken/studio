
"use client"

import React, { useState, useEffect, useRef } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, ShieldCheck, User as UserIcon, Palette, Loader2, Image as ImageIcon, Upload } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profileData, isLoading: isProfileLoading } = useDoc(userDocRef);

  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profileData) {
      setUsername(profileData.username || '');
      setStatusMessage(profileData.statusMessage || '');
      setAvatarUrl(profileData.profilePictureUrl || '');
      setBannerUrl(profileData.bannerUrl || '');
    } else if (user) {
      setUsername(user.displayName || '');
      setAvatarUrl(user.photoURL || `https://picsum.photos/seed/${user.uid}/200/200`);
    }
  }, [profileData, user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'banner') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Aumentato il limite a 20MB come richiesto (Firestore ha comunque un limite di 1MB per documento)
    const MAX_SIZE = 20 * 1024 * 1024; 
    if (file.size > MAX_SIZE) {
      toast({
        variant: "destructive",
        title: "File troppo grande",
        description: "L'immagine deve essere inferiore a 20MB."
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (type === 'avatar') {
        setAvatarUrl(base64String);
      } else {
        setBannerUrl(base64String);
      }
      toast({
        title: "Immagine caricata",
        description: `Nuova ${type === 'avatar' ? 'foto profilo' : 'immagine banner'} pronta per essere salvata.`
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!user || !db) return;
    
    setIsSaving(true);
    try {
      await setDoc(doc(db, 'users', user.uid), {
        id: user.uid,
        username,
        statusMessage,
        profilePictureUrl: avatarUrl,
        bannerUrl: bannerUrl,
        updatedAt: new Date().toISOString(),
        createdAt: profileData?.createdAt || new Date().toISOString()
      }, { merge: true });

      toast({
        title: "Profilo Aggiornato",
        description: "Le tue modifiche sono state salvate con successo."
      });
      setIsEditing(false);
    } catch (error: any) {
      console.error(error);
      let errorMessage = "Impossibile salvare le modifiche.";
      
      // Gestione specifica per il limite di dimensione di Firestore (1MB)
      if (error.code === 'invalid-argument' || error.message?.toLowerCase().includes('too large')) {
        errorMessage = "L'immagine è troppo pesante per il database (limite Firestore: 1MB). Prova con un file più piccolo o ottimizzato.";
      }

      toast({
        variant: "destructive",
        title: "Errore di Salvataggio",
        description: errorMessage
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isUserLoading || isProfileLoading) {
    return (
      <AppLayout>
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout>
        <div className="flex-1 flex items-center justify-center p-8">
          <Card className="max-w-md w-full text-center p-8">
            <h2 className="text-xl font-bold mb-4">Accesso Richiesto</h2>
            <p className="text-muted-foreground">Devi aver effettuato l'accesso per visualizzare e modificare il tuo profilo.</p>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex-1 p-4 md:p-8 overflow-y-auto bg-muted/30">
        <div className="max-w-2xl mx-auto space-y-8">
          <header className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold">Impostazioni Utente</h1>
            <p className="text-muted-foreground">Personalizza la tua identità nel Nexus.</p>
          </header>

          <Card className="border-none shadow-sm overflow-hidden bg-card">
            <div className="relative">
              {/* Banner Area */}
              <div 
                className="h-40 md:h-48 bg-primary relative overflow-hidden group/banner cursor-pointer"
                onClick={() => isEditing && bannerInputRef.current?.click()}
              >
                {bannerUrl ? (
                  <img src={bannerUrl} alt="Banner" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-primary to-accent opacity-50" />
                )}
                {isEditing && (
                  <div className="absolute inset-0 bg-black/20 group-hover/banner:bg-black/40 flex flex-col items-center justify-center transition-all">
                    <div className="bg-background/80 backdrop-blur-sm p-3 rounded-full shadow-lg mb-2">
                      <ImageIcon className="w-6 h-6 text-primary" />
                    </div>
                    <span className="text-white text-xs font-bold uppercase tracking-wider bg-black/50 px-3 py-1 rounded-full">Carica Banner (GIF OK, Max 20MB)</span>
                  </div>
                )}
                <input 
                  type="file" 
                  className="hidden" 
                  ref={bannerInputRef} 
                  accept="image/*" 
                  onChange={(e) => handleFileChange(e, 'banner')}
                />
              </div>

              {/* Avatar Area */}
              <div className="absolute -bottom-12 left-8 p-1.5 bg-card rounded-full shadow-lg">
                <div 
                  className="relative group/avatar cursor-pointer"
                  onClick={() => isEditing && avatarInputRef.current?.click()}
                >
                  <Avatar className="w-24 h-24 border-4 border-card">
                    <AvatarImage src={avatarUrl} />
                    <AvatarFallback>{username ? username[0] : '?'}</AvatarFallback>
                  </Avatar>
                  {isEditing && (
                    <div className="absolute inset-0 bg-black/40 group-hover/avatar:bg-black/60 rounded-full flex flex-col items-center justify-center transition-all">
                      <Camera className="text-white w-6 h-6 mb-1" />
                      <span className="text-white text-[8px] font-bold uppercase">Carica</span>
                    </div>
                  )}
                  <input 
                    type="file" 
                    className="hidden" 
                    ref={avatarInputRef} 
                    accept="image/*" 
                    onChange={(e) => handleFileChange(e, 'avatar')}
                  />
                </div>
              </div>
            </div>
            
            <CardContent className="pt-16 pb-8 px-8 space-y-6">
              <div className="flex items-center justify-between border-b pb-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    {username || 'Utente Nexus'} 
                    <span className="text-muted-foreground font-normal text-sm">#{user.uid.substring(0, 4)}</span>
                  </h3>
                  <div className="flex items-center gap-2 text-xs bg-muted px-2 py-1 rounded w-fit">
                    <ShieldCheck className="w-3 h-3 text-primary" />
                    Membro Pro Nexus
                  </div>
                </div>
                {!isEditing && (
                  <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                    Modifica Profilo Utente
                  </Button>
                )}
              </div>

              {isEditing ? (
                <div className="grid gap-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="username" className="text-xs uppercase font-bold text-muted-foreground">Nome Visualizzato</Label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input 
                          id="username" 
                          value={username} 
                          onChange={(e) => setUsername(e.target.value)} 
                          className="pl-10"
                          placeholder="Il tuo nome..."
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs uppercase font-bold text-muted-foreground">Galleria Foto Profilo</Label>
                      <Button 
                        type="button" 
                        variant="secondary" 
                        className="w-full gap-2 h-10"
                        onClick={() => avatarInputRef.current?.click()}
                      >
                        <Upload className="w-4 h-4" />
                        Scegli dalla Galleria
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs uppercase font-bold text-muted-foreground">Galleria Banner</Label>
                    <Button 
                      type="button" 
                      variant="secondary" 
                      className="w-full gap-2 h-10"
                      onClick={() => bannerInputRef.current?.click()}
                    >
                      <ImageIcon className="w-4 h-4" />
                      Scegli Banner o GIF (Max 20MB)
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status" className="text-xs uppercase font-bold text-muted-foreground">Su di me</Label>
                    <Textarea 
                      id="status" 
                      value={statusMessage} 
                      onChange={(e) => setStatusMessage(e.target.value)} 
                      placeholder="Racconta qualcosa di te..."
                      className="resize-none h-24"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs uppercase font-bold text-muted-foreground">Su di me</p>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">
                      {statusMessage || 'Nessuna informazione fornita.'}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
            
            <CardFooter className="bg-muted/50 rounded-b-lg border-t px-8 py-4 flex justify-between items-center">
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <Palette className="w-4 h-4" />
                {isEditing ? 'Stai caricando contenuti multimediali di grandi dimensioni.' : 'Personalizza il tuo tema e altro.'}
              </p>
              {isEditing && (
                <div className="flex gap-3">
                  <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)} disabled={isSaving}>Annulla</Button>
                  <Button size="sm" onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Salva Modifiche
                  </Button>
                </div>
              )}
            </CardFooter>
          </Card>

          <Card className="border-none shadow-sm bg-destructive/5 border-destructive/20 overflow-hidden">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>Actions here cannot be undone. Please be careful.</CardDescription>
            </CardHeader>
            <CardFooter className="bg-destructive/10 pt-4 flex gap-4">
              <Button variant="destructive" size="sm">Elimina Account</Button>
              <Button variant="outline" size="sm">Disabilita Account</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
