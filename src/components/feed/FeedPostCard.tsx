
"use client"

import React, { useState } from 'react';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Share2, EyeOff, Eye, MoreHorizontal, Play, Music, Film } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';

interface FeedPostCardProps {
  post: any;
}

export function FeedPostCard({ post }: FeedPostCardProps) {
  const { user } = useUser();
  const db = useFirestore();
  const [showNsfw, setShowNsfw] = useState(!post.isNsfw);

  const authorName = post.authorName || 'User';
  const authorAvatar = post.authorAvatar || `https://picsum.photos/seed/${post.authorId}/200/200`;

  const reactionsQuery = useMemoFirebase(() => {
    if (!db || !post.id) return null;
    return collection(db, 'feedPosts', post.id, 'reactions');
  }, [db, post.id]);
  
  const { data: reactions } = useCollection(reactionsQuery);
  const userReaction = reactions?.find(r => r.userId === user?.uid);
  const likeCount = reactions?.length || 0;

  const commentsQuery = useMemoFirebase(() => {
    if (!db || !post.id) return null;
    return collection(db, 'feedPosts', post.id, 'comments');
  }, [db, post.id]);
  const { data: comments } = useCollection(commentsQuery);
  const commentCount = comments?.length || 0;

  const handleLike = () => {
    if (!user) {
      toast({ title: "Accedi per interagire", variant: "destructive" });
      return;
    }
  };

  const renderMedia = () => {
    if (!post.mediaUrl) return null;

    const isBlurred = post.isNsfw && !showNsfw;

    switch (post.mediaType) {
      case 'image':
        return (
          <div className="relative rounded-xl overflow-hidden bg-muted aspect-video border group">
            <img 
              src={post.mediaUrl} 
              alt="Post media" 
              className={cn(
                "w-full h-full object-cover transition-all duration-500",
                isBlurred && "blur-2xl scale-110 brightness-50"
              )}
            />
            {isBlurred && nsfwOverlay()}
            {showNsfw && post.isNsfw && nsfwToggle()}
          </div>
        );
      case 'video':
        return (
          <div className="relative rounded-xl overflow-hidden bg-black aspect-video border group">
            <video 
              src={post.mediaUrl} 
              controls={!isBlurred}
              className={cn(
                "w-full h-full object-contain transition-all duration-500",
                isBlurred && "blur-2xl scale-110 brightness-50"
              )}
            />
            {isBlurred && nsfwOverlay()}
            {showNsfw && post.isNsfw && nsfwToggle()}
          </div>
        );
      case 'audio':
        return (
          <div className="bg-muted/50 p-4 rounded-xl border flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                <Music className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <span className="text-xs font-bold text-muted-foreground uppercase">Audio Content</span>
              </div>
            </div>
            {isBlurred ? (
              <div className="flex flex-col items-center gap-2 p-2 bg-background/50 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                <span className="text-xs">Audio contrassegnato come sensibile</span>
                <Button variant="outline" size="sm" onClick={() => setShowNsfw(true)} className="h-7 text-[10px]">
                  Ascolta comunque
                </Button>
              </div>
            ) : (
              <audio src={post.mediaUrl} controls className="w-full h-8" />
            )}
          </div>
        );
      default:
        return null;
    }
  };

  const nsfwOverlay = () => (
    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white z-10">
      <EyeOff className="w-12 h-12 mb-4 opacity-80" />
      <h4 className="text-lg font-bold mb-1">Contenuto Sensibile</h4>
      <p className="text-sm opacity-90 mb-6 max-w-[250px]">
        NSFW (Not Safe For Work).
      </p>
      <Button 
        onClick={() => setShowNsfw(true)}
        variant="secondary"
        className="rounded-full px-8 bg-white/20 backdrop-blur-md hover:bg-white/30 border-white/20"
      >
        Mostra contenuto
      </Button>
    </div>
  );

  const nsfwToggle = () => (
    <Button 
      onClick={() => setShowNsfw(false)}
      variant="ghost" 
      size="sm"
      className="absolute top-2 right-2 bg-black/40 text-white hover:bg-black/60 backdrop-blur-md rounded-full h-8 px-3 text-[10px]"
    >
      <Eye className="w-3 h-3 mr-1" />
      Nascondi
    </Button>
  );

  return (
    <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-all bg-card">
      <CardHeader className="p-4 flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10 border">
            <AvatarImage src={authorAvatar} />
            <AvatarFallback>{authorName[0]}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-bold text-sm leading-none hover:underline cursor-pointer">
              {authorName}
            </span>
            <span className="text-[11px] text-muted-foreground mt-1">
              {post.createdAt ? formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: it }) : 'proprio ora'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {post.mediaType === 'audio' && <Music className="w-3.5 h-3.5 text-muted-foreground" />}
          {post.mediaType === 'video' && <Film className="w-3.5 h-3.5 text-muted-foreground" />}
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="px-4 pb-4 space-y-4">
        {post.content && (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {post.content}
          </p>
        )}
        {renderMedia()}
      </CardContent>

      <CardFooter className="px-4 py-2 border-t flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="sm" 
            className={cn(
              "h-9 px-3 gap-2 rounded-lg transition-colors",
              userReaction ? "text-red-500 bg-red-50 hover:bg-red-100" : "text-muted-foreground hover:text-foreground"
            )}
            onClick={handleLike}
          >
            <Heart className={cn("w-4 h-4", userReaction && "fill-current")} />
            <span className="text-xs font-medium">{likeCount}</span>
          </Button>
          
          <Button variant="ghost" size="sm" className="h-9 px-3 gap-2 text-muted-foreground hover:text-foreground rounded-lg">
            <MessageCircle className="w-4 h-4" />
            <span className="text-xs font-medium">{commentCount}</span>
          </Button>
        </div>

        <Button variant="ghost" size="sm" className="h-9 px-3 gap-2 text-muted-foreground hover:text-foreground rounded-lg">
          <Share2 className="w-4 h-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
