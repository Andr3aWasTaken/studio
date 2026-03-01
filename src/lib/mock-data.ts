
export interface Channel {
  id: string;
  name: string;
  type: 'text' | 'voice';
}

export interface User {
  id: string;
  username: string;
  avatar: string;
  status: 'online' | 'idle' | 'dnd' | 'offline';
  statusMessage?: string;
}

export interface Server {
  id: string;
  name: string;
  icon: string;
  channels: Channel[];
  members: User[];
  ownerId: string;
}

export const MOCK_USERS: User[] = [
  { id: 'u1', username: 'Alex', avatar: 'https://picsum.photos/seed/u1/200/200', status: 'online', statusMessage: 'Coding NexusChat 🚀' },
  { id: 'u2', username: 'Sarah', avatar: 'https://picsum.photos/seed/u2/200/200', status: 'idle', statusMessage: 'At the gym' },
  { id: 'u3', username: 'Mike', avatar: 'https://picsum.photos/seed/u3/200/200', status: 'dnd', statusMessage: 'Studying' },
  { id: 'u4', username: 'Emma', avatar: 'https://picsum.photos/seed/u4/200/200', status: 'online' },
  { id: 'u5', username: 'NexusBot', avatar: 'https://picsum.photos/seed/bot/200/200', status: 'online', statusMessage: 'AI Helper' },
];

export const CURRENT_USER: User = MOCK_USERS[0];

export const MOCK_SERVERS: Server[] = [
  {
    id: 's1',
    name: 'Nexus Core',
    icon: 'https://picsum.photos/seed/core/200/200',
    ownerId: 'u1',
    channels: [
      { id: 'c1', name: 'general', type: 'text' },
      { id: 'c2', name: 'announcements', type: 'text' },
      { id: 'c3', name: 'tech-talk', type: 'text' },
    ],
    members: MOCK_USERS,
  },
  {
    id: 's2',
    name: 'Creative Den',
    icon: 'https://picsum.photos/seed/art/200/200',
    ownerId: 'u2',
    channels: [
      { id: 'c4', name: 'art-sharing', type: 'text' },
      { id: 'c5', name: 'critiques', type: 'text' },
    ],
    members: [MOCK_USERS[1], MOCK_USERS[0], MOCK_USERS[3]],
  },
  {
    id: 's3',
    name: 'Gamer Hub',
    icon: 'https://picsum.photos/seed/game/200/200',
    ownerId: 'u3',
    channels: [
      { id: 'c6', name: 'looking-for-group', type: 'text' },
      { id: 'c7', name: 'patch-notes', type: 'text' },
      { id: 'c8', name: 'general-gaming', type: 'text' },
    ],
    members: [MOCK_USERS[2], MOCK_USERS[0], MOCK_USERS[4]],
  },
];
