
"use client"

import React, { useState, useEffect, useRef } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Camera, ShieldCheck, User as UserIcon, Palette, Loader2, Image as ImageIcon, Upload, Languages } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'it', label: 'Italiano' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
];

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
  const [language, setLanguage] = useState('en');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profileData) {
      setUsername(profileData.username || '');
      setStatusMessage(profileData.statusMessage || '');
      setAvatarUrl(profileData.profilePictureUrl || '');
      setBannerUrl(profileData.bannerUrl || '');
      setLanguage(profileData.language || 'en');
    } else if (user) {
      setUsername(user.displayName || '');
      setAvatarUrl(user.photoURL || `https://picsum.photos/seed/${user.uid}/200/200`);
    }
  }, [profileData, user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'banner') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const MAX_SIZE = 5 * 1024 * 1024; 
    if (file.size > MAX_SIZE) {
      toast({
        variant: "destructive",
        title: "File too large",
        description: "Image must be under 5MB."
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
        title: "Image uploaded",
        description: `New ${type === 'avatar' ? 'profile picture' : 'banner image'} is ready to be saved.`
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!user || !db) return;
    
    setIsSaving(true);
    const docRef = doc(db, 'users', user.uid);
    
    setDocumentNonBlocking(docRef, {
      id: user.uid,
      username,
      statusMessage,
      profilePictureUrl: avatarUrl,
      bannerUrl: bannerUrl,
      language,
      updatedAt: new Date().toISOString(),
      createdAt: profileData?.createdAt || new Date().toISOString()
    }, { merge: true });

    toast({
      title: "Profile Updated",
      description: "Your changes have been saved successfully."
    });
    setIsEditing(false);
    setIsSaving(false);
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
            <h2 className="text-xl font-bold mb-4">Login Required</h2>
            <p className="text-muted-foreground">You must be logged in to view and edit your profile.</p>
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
            <h1 className="text-3xl font-bold">User Settings</h1>
            <p className="text-muted-foreground">Customize your identity in the Nexus.</p>
          </header>

          <Card className="border-none shadow-sm overflow-hidden bg-card">
            <div className="relative">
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
                    <span className="text-white text-xs font-bold uppercase tracking-wider bg-black/50 px-3 py-1 rounded-full">Upload Banner (Max 5MB)</span>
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
                      <span className="text-white text-[8px] font-bold uppercase">Upload</span>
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
                    {username || 'Nexus User'} 
                    <span className="text-muted-foreground font-normal text-sm">#{user.uid.substring(0, 4)}</span>
                  </h3>
                  <div className="flex items-center gap-2 text-xs bg-muted px-2 py-1 rounded w-fit">
                    <ShieldCheck className="w-3 h-3 text-primary" />
                    Pro Nexus Member
                  </div>
                </div>
                {!isEditing && (
                  <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                    Edit Profile
                  </Button>
                )}
              </div>

              {isEditing ? (
                <div className="grid gap-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="username" className="text-xs uppercase font-bold text-muted-foreground">Display Name</Label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input 
                          id="username" 
                          value={username} 
                          onChange={(e) => setUsername(e.target.value)} 
                          className="pl-10"
                          placeholder="Your name..."
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs uppercase font-bold text-muted-foreground">Language</Label>
                      <Select value={language} onValueChange={setLanguage}>
                        <SelectTrigger className="w-full h-10 rounded-lg">
                          <div className="flex items-center gap-2">
                            <Languages className="w-4 h-4 text-muted-foreground" />
                            <SelectValue placeholder="Select Language" />
                          </div>
                        </SelectTrigger>
                        <SelectContent className="rounded-lg shadow-xl border-none">
                          {LANGUAGES.map((lang) => (
                            <SelectItem key={lang.value} value={lang.value} className="rounded-md">
                              {lang.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs uppercase font-bold text-muted-foreground">About Me</Label>
                    <Textarea 
                      id="status" 
                      value={statusMessage} 
                      onChange={(e) => setStatusMessage(e.target.value)} 
                      placeholder="Tell us something about yourself..."
                      className="resize-none h-24"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs uppercase font-bold text-muted-foreground">About Me</p>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">
                      {statusMessage || 'No bio provided.'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs uppercase font-bold text-muted-foreground">Language</p>
                    <p className="text-sm">
                      {LANGUAGES.find(l => l.value === language)?.label || 'English'}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
            
            <CardFooter className="bg-muted/50 rounded-b-lg border-t px-8 py-4 flex justify-between items-center">
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <Palette className="w-4 h-4" />
                {isEditing ? 'You are uploading media content.' : 'Personalize your theme and more.'}
              </p>
              {isEditing && (
                <div className="flex gap-3">
                  <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)} disabled={isSaving}>Cancel</Button>
                  <Button size="sm" onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Save Changes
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
              <Button variant="destructive" size="sm">Delete Account</Button>
              <Button variant="outline" size="sm">Disable Account</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
