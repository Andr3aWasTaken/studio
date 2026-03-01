
"use client"

import React, { useState, useEffect } from 'react';
import { Send, Sparkles, Loader2, PlusCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { aiMessageAssist } from '@/ai/flows/ai-message-assist';
import { Message } from './MessageList';
import { cn } from '@/lib/utils';

interface MessageInputProps {
  onSendMessage: (content: string) => void;
  conversationHistory?: Message[];
}

export function MessageInput({ onSendMessage, conversationHistory }: MessageInputProps) {
  const [content, setContent] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!content.trim()) return;
    onSendMessage(content);
    setContent('');
    setSuggestions([]);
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

  return (
    <div className="p-4 space-y-3">
      {suggestions.length > 0 && (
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
            Clear
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-center gap-2 bg-muted p-1 px-2 rounded-xl focus-within:ring-2 focus-within:ring-primary/30 transition-shadow">
        <button type="button" className="p-2 text-muted-foreground hover:text-foreground transition-colors">
          <PlusCircle className="w-5 h-5" />
        </button>
        <Input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Type your message..."
          className="bg-transparent border-none focus-visible:ring-0 shadow-none h-11"
        />
        <div className="flex items-center gap-1">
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
          <Button 
            type="submit" 
            size="icon" 
            disabled={!content.trim()}
            className="rounded-lg bg-primary hover:bg-primary/90"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </form>
    </div>
  );
}
