
"use client"

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Compass, Users } from 'lucide-react';
import { MOCK_SERVERS } from '@/lib/mock-data';

export default function DiscoverPage() {
  return (
    <AppLayout>
      <div className="flex-1 overflow-y-auto bg-muted/10">
        <div className="relative h-64 bg-primary flex flex-col items-center justify-center text-primary-foreground text-center p-8 overflow-hidden">
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <Compass className="w-full h-full scale-150 rotate-12" />
          </div>
          <h1 className="text-4xl font-bold mb-4 z-10">Find your community on NexusChat</h1>
          <p className="text-xl max-w-2xl z-10 opacity-90">From gaming to art, there's a place for everyone. Discovery starts here.</p>
          <div className="mt-8 w-full max-w-lg relative z-10">
            <Input 
              placeholder="Search for servers..." 
              className="h-12 pl-12 bg-white/10 border-white/20 text-white placeholder:text-white/60 rounded-xl focus-visible:ring-white/40" 
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 w-5 h-5" />
          </div>
        </div>

        <div className="max-w-6xl mx-auto p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Featured Communities</h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">Gaming</Button>
              <Button variant="outline" size="sm">Music</Button>
              <Button variant="outline" size="sm">Technology</Button>
              <Button variant="outline" size="sm">Art</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MOCK_SERVERS.map(server => (
              <Card key={server.id} className="overflow-hidden hover:shadow-lg transition-shadow border-none shadow-sm">
                <div className="h-32 bg-accent/20 relative">
                  <img src={`https://picsum.photos/seed/${server.id}-banner/600/200`} className="w-full h-full object-cover opacity-80" alt="" />
                </div>
                <div className="px-4 -mt-8 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-card p-1 shadow-md">
                    <img src={server.icon} className="w-full h-full rounded-xl object-cover" alt="" />
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {server.name}
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    The ultimate community for {server.name.toLowerCase()} enthusiasts. Join thousands of others and discuss your favorite topics!
                  </CardDescription>
                </CardHeader>
                <CardFooter className="flex items-center justify-between border-t pt-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Users className="w-4 h-4" />
                    <span>{server.members.length * 1234} members</span>
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span>{Math.floor(server.members.length * 456)} online</span>
                  </div>
                  <Button size="sm">Join Server</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
