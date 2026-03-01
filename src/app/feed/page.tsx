
"use client"

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useCollection, useMemoFirebase, useFirestore } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { FeedPostCard } from '@/components/feed/FeedPostCard';
import { CreatePostDialog } from '@/components/feed/CreatePostDialog';
import { Loader2, Rss } from 'lucide-react';

export default function FeedPage() {
  const db = useFirestore();

  const postsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'feedPosts'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: posts, isLoading } = useCollection(postsQuery);

  return (
    <AppLayout>
      <div className="flex-1 flex flex-col min-w-0 bg-background overflow-hidden">
        <header className="h-12 border-b border-border/50 px-4 flex items-center justify-between shadow-sm bg-background/80 backdrop-blur-sm z-10 shrink-0">
          <div className="flex items-center gap-2 font-bold text-lg">
            <Rss className="w-5 h-5 text-orange-500" />
            <span>Nexus Feed</span>
          </div>
          <CreatePostDialog />
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-muted/20">
          <div className="max-w-2xl mx-auto space-y-6">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <p>Loading the latest stories...</p>
              </div>
            ) : posts && posts.length > 0 ? (
              posts.map((post) => (
                <FeedPostCard key={post.id} post={post} />
              ))
            ) : (
              <div className="text-center py-20 bg-card rounded-xl border border-dashed p-10">
                <h3 className="text-xl font-bold mb-2">The feed is empty</h3>
                <p className="text-muted-foreground mb-6">Be the first one to share something with the community!</p>
                <CreatePostDialog />
              </div>
            )}
          </div>
        </main>
      </div>
    </AppLayout>
  );
}
