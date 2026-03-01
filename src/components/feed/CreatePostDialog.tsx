
"use client"

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Plus, Image as ImageIcon, Loader2, AlertTriangle } from 'lucide-react';
import { useUser, useFirestore } from '@/firebase';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';

export function CreatePostDialog() {
  const { user } = useUser();
  const db = useFirestore();
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [isNsfw, setIsNsfw] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;
    if (!content.trim() && !mediaUrl.trim()) return;

    setIsLoading(true);
    try {
      const postRef = doc(collection(db, 'feedPosts'));
      await setDoc(postRef, {
        id: postRef.id,
        authorId: user.uid,
        authorName: user.displayName || 'Anonimo',
        authorAvatar: user.photoURL || `https://picsum.photos/seed/${user.uid}/200/200`,
        content,
        mediaUrl,
        isNsfw,
        createdAt: new Date().toISOString(),
      });

      toast({ title: "Post pubblicato con successo!" });
      setOpen(false);
      setContent('');
      setMediaUrl('');
      setIsNsfw(false);
    } catch (error) {
      console.error(error);
      toast({ title: "Errore durante la pubblicazione", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-full gap-2 bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Nuovo Post</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Crea un nuovo post</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="content">Cosa stai pensando?</Label>
            <Textarea 
              id="content" 
              placeholder="Condividi qualcosa con la community..." 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="resize-none h-32 focus-visible:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="media" className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-muted-foreground" />
              URL Immagine o Video (opzionale)
            </Label>
            <Input 
              id="media" 
              placeholder="https://esempio.com/immagine.jpg" 
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              className="focus-visible:ring-primary"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl border border-dashed">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                <Label htmlFor="nsfw" className="font-bold">Contenuto NSFW</Label>
              </div>
              <p className="text-xs text-muted-foreground">
                Offusca il contenuto multimediale per impostazione predefinita.
              </p>
            </div>
            <Switch 
              id="nsfw" 
              checked={isNsfw}
              onCheckedChange={setIsNsfw}
            />
          </div>

          <DialogFooter>
            <Button 
              type="submit" 
              disabled={isLoading || (!content.trim() && !mediaUrl.trim())}
              className="w-full sm:w-auto min-w-[120px]"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Pubblica"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
