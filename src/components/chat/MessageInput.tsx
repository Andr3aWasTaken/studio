
"use client"

import React, { useState, useRef } from 'react';
import { Send, Sparkles, Loader2, PlusCircle, Smile, ImageIcon, X, Film } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { aiMessageAssist } from '@/ai/flows/ai-message-assist';
import { Message } from './MessageList';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface MessageInputProps {
  onSendMessage: (content: string, media?: { url: string, type: 'image' | 'video' | 'file' }) => void;
  conversationHistory?: Message[];
  showAi?: boolean;
}

const EMOJIS = ["😀", "😂", "🥰", "😎", "🤔", "🔥", "🚀", "✨", "❤️", "👍", "🙌", "🎉", "😢", "😡", "🙄", "💀"];

export function MessageInput({ onSendMessage, conversationHistory, showAi = true }: MessageInputProps) {
  const [content, setContent] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [pendingMedia, setPendingMedia] = useState<{ url: string, type: 'image' | 'video' | 'file' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!content.trim() && !pendingMedia) return;
    
    onSendMessage(content, pendingMedia || undefined);
    
    setContent('');
    setSuggestions([]);
    setPendingMedia(null);
  };

  const handleAiAssist = async () => {
    if (!content.trim() && (!conversationHistory || conversationHistory.length === 0)) return;
    setIsAiLoading(true);
    try {
      const history = conversationHistory?.slice(-5).map(m => ({
        role: m.user.id === 'u1' ? 'user' : 'model' as 'user' | 'model',
        content: m.content
      }));
      
      const result = await aiMessageAssist({
        currentMessage: content,
        conversationHistory: history
      });
      setSuggestions(result.suggestions);
    } catch (error) {
      console.error("AI Assist failed:", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setContent(suggestion);
    setSuggestions([]);
  };

  const handleEmojiClick = (emoji: string) => {
    setContent(prev => prev + emoji);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "File troppo grande",
        description: "Il file deve essere inferiore a 5MB."
      });
      return;
    }

    const type = file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : 'file';
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setPendingMedia({
        url: reader.result as string,
        type: type as any
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-4 space-y-3 bg-background border-t">
      {showAi && suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => handleSuggestionClick(s)}
              className="bg-accent/10 border border-accent/20 text-accent-foreground text-[11px] px-3 py-1 rounded-full hover:bg-accent/20 transition-colors flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" />
              {s}
            </button>
          ))}
          <button 
            onClick={() => setSuggestions([])}
            className="text-[11px] text-muted-foreground hover:underline"
          >
            Cancella suggerimenti
          </button>
        </div>
      )}

      {pendingMedia && (
        <div className="relative w-20 h-20 rounded-lg overflow-hidden border group bg-muted flex items-center justify-center">
          {pendingMedia.type === 'image' ? (
            <img src={pendingMedia.url} className="w-full h-full object-cover" alt="Anteprima" />
          ) : pendingMedia.type === 'video' ? (
            <Film className="w-8 h-8 text-muted-foreground" />
          ) : (
            <PlusCircle className="w-8 h-8 text-muted-foreground" />
          )}
          <button 
            onClick={() => setPendingMedia(null)}
            className="absolute top-1 right-1 p-0.5 bg-black/60 text-white rounded-full hover:bg-black/80 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-center gap-2 bg-muted p-1 px-2 rounded-xl focus-within:ring-2 focus-within:ring-primary/30 transition-shadow">
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          onChange={handleFileSelect}
          accept="image/*,video/*"
        />
        
        <button 
          type="button" 
          onClick={() => fileInputRef.current?.click()}
          className="p-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <PlusCircle className="w-5 h-5" />
        </button>

        <Input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Scrivi un messaggio..."
          className="bg-transparent border-none focus-visible:ring-0 shadow-none h-11"
        />

        <div className="flex items-center gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <Smile className="w-5 h-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent side="top" align="end" className="w-64 p-2">
              <div className="grid grid-cols-4 gap-2">
                {EMOJIS.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => handleEmojiClick(emoji)}
                    className="text-2xl p-2 hover:bg-muted rounded-md transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          {showAi && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleAiAssist}
              disabled={isAiLoading}
              className={cn(
                "text-accent hover:text-accent hover:bg-accent/10 rounded-lg",
                isAiLoading && "animate-pulse"
              )}
            >
              {isAiLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            </Button>
          )}
          
          <Button 
            type="submit" 
            size="icon" 
            disabled={!content.trim() && !pendingMedia}
            className="rounded-lg bg-primary hover:bg-primary/90"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </form>
    </div>
  );
}
