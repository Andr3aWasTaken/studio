
"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, ImageIcon, Music, Film, Type, Loader2, AlertTriangle, Sparkles } from 'lucide-react';
import { useUser, useFirestore } from '@/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';

export default function NewPostPage() {
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'text' | 'image' | 'audio' | 'video'>('text');
  const [isNsfw, setIsNsfw] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) {
      toast({ title: "Devi aver effettuato l'accesso per postare", variant: "destructive" });
      return;
    }
    if (!content.trim() && !mediaUrl.trim()) return;

    setIsLoading(true);
    try {
      const postRef = doc(collection(db, 'feedPosts'));
      await setDoc(postRef, {
        id: postRef.id,
        authorId: user.uid,
        authorName: user.displayName || 'Utente Anonimo',
        authorAvatar: user.photoURL || `https://picsum.photos/seed/${user.uid}/200/200`,
        content,
        mediaUrl: mediaType === 'text' ? '' : mediaUrl,
        mediaType,
        isNsfw,
        createdAt: new Date().toISOString(),
      });

      toast({ title: "Post pubblicato nel Nexus!" });
      router.push('/feed');
    } catch (error) {
      console.error(error);
      toast({ title: "Errore durante la pubblicazione", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex-1 bg-muted/20 overflow-y-auto p-4 md:p-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <Button 
            variant="ghost" 
            className="gap-2 text-muted-foreground hover:text-foreground"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4" />
            Torna indietro
          </Button>

          <Card className="border-none shadow-xl bg-card">
            <CardHeader className="border-b bg-primary/5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-xl text-primary">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Crea un nuovo Post</CardTitle>
                  <p className="text-sm text-muted-foreground">Personalizza il tuo contenuto multimediale per la community.</p>
                </div>
              </div>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="p-8 space-y-8">
                <div className="space-y-3">
                  <Label htmlFor="content" className="text-base font-bold">Il tuo messaggio</Label>
                  <Textarea 
                    id="content" 
                    placeholder="Cosa vuoi condividere oggi con il Nexus?" 
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="resize-none h-40 text-lg focus-visible:ring-primary border-muted-foreground/20"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label className="text-base font-bold">Tipo di Contenuto</Label>
                    <Select value={mediaType} onValueChange={(value: any) => setMediaType(value)}>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="Scegli tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">
                          <div className="flex items-center gap-2">
                            <Type className="w-4 h-4 text-muted-foreground" /> Solo Testo
                          </div>
                        </SelectItem>
                        <SelectItem value="image">
                          <div className="flex items-center gap-2">
                            <ImageIcon className="w-4 h-4 text-blue-500" /> Immagine
                          </div>
                        </SelectItem>
                        <SelectItem value="audio">
                          <div className="flex items-center gap-2">
                            <Music className="w-4 h-4 text-purple-500" /> Audio / Canzone
                          </div>
                        </SelectItem>
                        <SelectItem value="video">
                          <div className="flex items-center gap-2">
                            <Film className="w-4 h-4 text-red-500" /> Video
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {mediaType !== 'text' && (
                    <div className="space-y-3">
                      <Label htmlFor="media" className="text-base font-bold">Link del file</Label>
                      <Input 
                        id="media" 
                        placeholder="Incolla l'URL qui..." 
                        value={mediaUrl}
                        onChange={(e) => setMediaUrl(e.target.value)}
                        className="h-12 focus-visible:ring-primary"
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between p-6 bg-orange-50/50 border border-orange-100 rounded-2xl">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-orange-600" />
                      <Label htmlFor="nsfw" className="text-base font-bold text-orange-900">Contenuto NSFW</Label>
                    </div>
                    <p className="text-sm text-orange-700/70">
                      Attiva questa opzione per offuscare automaticamente le immagini o i video sensibili.
                    </p>
                  </div>
                  <Switch 
                    id="nsfw" 
                    checked={isNsfw}
                    onCheckedChange={setIsNsfw}
                    className="data-[state=checked]:bg-orange-600"
                  />
                </div>
              </CardContent>
              <CardFooter className="p-8 bg-muted/30 border-t flex justify-end gap-4">
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={() => router.back()}
                  disabled={isLoading}
                >
                  Annulla
                </Button>
                <Button 
                  type="submit" 
                  disabled={isLoading || (!content.trim() && !mediaUrl.trim())}
                  className="px-8 h-12 text-base font-bold shadow-lg shadow-primary/20"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Pubblicazione...
                    </>
                  ) : "Pubblica nel Nexus"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
