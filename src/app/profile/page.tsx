
"use client"

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { CURRENT_USER } from '@/lib/mock-data';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, ShieldCheck, User as UserIcon, Palette } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function ProfilePage() {
  const [username, setUsername] = useState(CURRENT_USER.username);
  const [statusMessage, setStatusMessage] = useState(CURRENT_USER.statusMessage || '');

  const handleSave = () => {
    toast({
      title: "Profile Updated",
      description: "Your changes have been saved successfully."
    });
  };

  return (
    <AppLayout>
      <div className="flex-1 p-8 overflow-y-auto bg-muted/30">
        <div className="max-w-2xl mx-auto space-y-8">
          <header className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold">User Settings</h1>
            <p className="text-muted-foreground">Personalize your identity across the Nexus.</p>
          </header>

          <Card className="border-none shadow-sm">
            <div className="h-32 bg-primary rounded-t-lg relative">
              <div className="absolute -bottom-10 left-8 p-1.5 bg-card rounded-full shadow-lg">
                <div className="relative group cursor-pointer">
                  <Avatar className="w-24 h-24 border-4 border-card">
                    <AvatarImage src={CURRENT_USER.avatar} />
                    <AvatarFallback>{CURRENT_USER.username[0]}</AvatarFallback>
                  </Avatar>
                  <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="text-white w-6 h-6" />
                  </div>
                </div>
              </div>
            </div>
            
            <CardContent className="pt-16 pb-8 px-8 space-y-6">
              <div className="flex items-center justify-between border-b pb-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    {username} <span className="text-muted-foreground font-normal text-sm">#0001</span>
                  </h3>
                  <div className="flex items-center gap-2 text-xs bg-muted px-2 py-1 rounded w-fit">
                    <ShieldCheck className="w-3 h-3 text-primary" />
                    Nexus Pro Member
                  </div>
                </div>
                <Button variant="outline" size="sm">Edit User Profile</Button>
              </div>

              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-xs uppercase font-bold text-muted-foreground">Display Name</Label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input 
                      id="username" 
                      value={username} 
                      onChange={(e) => setUsername(e.target.value)} 
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status" className="text-xs uppercase font-bold text-muted-foreground">About Me</Label>
                  <Textarea 
                    id="status" 
                    value={statusMessage} 
                    onChange={(e) => setStatusMessage(e.target.value)} 
                    placeholder="Tell everyone what you're up to..."
                    className="resize-none h-24"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/50 rounded-b-lg border-t px-8 py-4 flex justify-between">
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Customize your theme, banner, and more.
              </p>
              <div className="flex gap-3">
                <Button variant="ghost" size="sm">Reset</Button>
                <Button size="sm" onClick={handleSave}>Save Changes</Button>
              </div>
            </CardFooter>
          </Card>

          <Card className="border-none shadow-sm bg-destructive/5 border-destructive/20 overflow-hidden">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>Actions here cannot be undone. Please be careful.</CardDescription>
            </CardHeader>
            <CardFooter className="bg-destructive/10 pt-4 flex gap-4">
              <Button variant="destructive" size="sm">Delete Account</Button>
              <Button variant="outline" size="sm">Disable Account</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
