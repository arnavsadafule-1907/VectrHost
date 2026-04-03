export type ServerStatus = 'online' | 'offline' | 'starting' | 'stopping';

export interface MinecraftServer {
  id: string;
  name: string;
  ip: string;
  status: ServerStatus;
  players: {
    current: number;
    max: number;
  };
  ram: {
    used: number;
    total: number;
  };
  cpu: number;
  version: string;
  versionHistory?: string[];
  uptime: string;
  tags: string[];
  location: string;
  icon?: string;
  history?: {
    timestamp: string;
    cpu: number;
    ram: number;
  }[];
  alerts?: {
    type: 'cpu' | 'ram' | 'disk';
    message: string;
    timestamp: any;
  }[];
}

export interface ConsoleLine {
  id: string;
  timestamp: string;
  type: 'info' | 'warn' | 'error' | 'chat';
  message: string;
}
