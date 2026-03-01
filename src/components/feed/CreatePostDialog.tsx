
"use client"

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, ImageIcon, Music, Film, Type, Loader2, AlertTriangle } from 'lucide-react';
import { useUser, useFirestore } from '@/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';

interface CreatePostDialogProps {
  trigger?: React.ReactNode;
}

export function CreatePostDialog({ trigger }: CreatePostDialogProps) {
  const { user } = useUser();
  const db = useFirestore();
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'text' | 'image' | 'audio' | 'video'>('text');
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
        mediaUrl: mediaType === 'text' ? '' : mediaUrl,
        mediaType,
        isNsfw,
        createdAt: new Date().toISOString(),
      });

      toast({ title: "Post pubblicato con successo!" });
      setOpen(false);
      resetForm();
    } catch (error) {
      console.error(error);
      toast({ title: "Errore durante la pubblicazione", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setContent('');
    setMediaUrl('');
    setMediaType('text');
    setIsNsfw(false);
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="rounded-full gap-2 bg-primary hover:bg-primary/90 shadow-lg">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Nuovo Post</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Condividi qualcosa nel Nexus</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="content">Il tuo messaggio</Label>
            <Textarea 
              id="content" 
              placeholder="Cosa vuoi dire alla community oggi?" 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="resize-none h-24 focus-visible:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tipo di Media</Label>
              <Select value={mediaType} onValueChange={(value: any) => setMediaType(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Scegli tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">
                    <div className="flex items-center gap-2">
                      <Type className="w-4 h-4" /> Solo Testo
                    </div>
                  </SelectItem>
                  <SelectItem value="image">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" /> Immagine
                    </div>
                  </SelectItem>
                  <SelectItem value="audio">
                    <div className="flex items-center gap-2">
                      <Music className="w-4 h-4" /> Audio / Canzone
                    </div>
                  </SelectItem>
                  <SelectItem value="video">
                    <div className="flex items-center gap-2">
                      <Film className="w-4 h-4" /> Video
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {mediaType !== 'text' && (
              <div className="space-y-2">
                <Label htmlFor="media">URL del file</Label>
                <Input 
                  id="media" 
                  placeholder="https://..." 
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  className="focus-visible:ring-primary"
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl border border-dashed">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                <Label htmlFor="nsfw" className="font-bold">Contenuto NSFW</Label>
              </div>
              <p className="text-xs text-muted-foreground">
                Offusca il contenuto multimediale sensibile.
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
