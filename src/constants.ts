import { MinecraftServer } from './types';

export const MOCK_SERVERS: MinecraftServer[] = [
  {
    id: 'srv-1',
    name: 'Survival World',
    ip: 'play.vectrhost.com:25565',
    status: 'online',
    players: { current: 12, max: 50 },
    ram: { used: 2.4, total: 4 },
    cpu: 15,
    version: '1.20.1',
    versionHistory: ['1.19.4', '1.18.2'],
    uptime: '12d 4h 22m',
    tags: ['survival', 'smp'],
    location: 'New York',
    alerts: [
      { type: 'cpu', message: 'High CPU usage detected (85%)', timestamp: new Date() }
    ]
  },
  {
    id: 'srv-2',
    name: 'Creative Build',
    ip: 'build.vectrhost.com:25566',
    status: 'offline',
    players: { current: 0, max: 20 },
    ram: { used: 0, total: 2 },
    cpu: 0,
    version: '1.20.1',
    versionHistory: ['1.19.2'],
    uptime: '0s',
    tags: ['creative', 'build'],
    location: 'London'
  },
];

export const UI_COLORS = {
  bg: '#0A0A0B',
  card: '#141417',
  accent: '#00A3FF', // Neon Blue
  border: '#1F1F23',
  text: {
    primary: '#FFFFFF',
    secondary: '#8E9299',
    muted: '#4B4B52',
  },
};
