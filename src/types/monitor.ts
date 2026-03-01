export interface Monitor {
  id: string;
  url: string;
  name: string;
  interval: number; // in minutes
  status: 'up' | 'down' | 'pending';
  lastCheck: string | null;
  nextCheck: string | null;
  uptime: number; // percentage
  checks: Check[];
}

export interface Check {
  id: string;
  timestamp: string;
  status: 'up' | 'down';
  responseTime: number; // ms
  statusCode: number;
  error?: string;
}

export interface Notification {
  id: string;
  type: 'email' | 'webhook' | 'slack';
  config: Record<string, string>;
  enabled: boolean;
}

export interface MonitorStats {
  totalMonitors: number;
  upCount: number;
  downCount: number;
  avgUptime: number;
}
