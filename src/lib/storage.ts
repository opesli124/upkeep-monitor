import { Monitor, Notification } from '../types/monitor';

const STORAGE_KEYS = {
  MONITORS: 'upkeep_monitors',
  NOTIFICATIONS: 'upkeep_notifications',
};

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export function getMonitors(): Monitor[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.MONITORS);
  return data ? JSON.parse(data) : [];
}

export function saveMonitors(monitors: Monitor[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.MONITORS, JSON.stringify(monitors));
}

export function addMonitor(url: string, name: string, interval: number = 5): Monitor {
  const monitors = getMonitors();
  const monitor: Monitor = {
    id: generateId(),
    url,
    name: name || url,
    interval,
    status: 'pending',
    lastCheck: null,
    nextCheck: null,
    uptime: 100,
    checks: [],
  };
  monitors.push(monitor);
  saveMonitors(monitors);
  return monitor;
}

export function removeMonitor(id: string): void {
  const monitors = getMonitors().filter(m => m.id !== id);
  saveMonitors(monitors);
}

export function updateMonitor(id: string, updates: Partial<Monitor>): void {
  const monitors = getMonitors();
  const index = monitors.findIndex(m => m.id === id);
  if (index !== -1) {
    monitors[index] = { ...monitors[index], ...updates };
    saveMonitors(monitors);
  }
}

export function getNotifications(): Notification[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
  return data ? JSON.parse(data) : [];
}

export function saveNotifications(notifications: Notification[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
}

export function addNotification(type: Notification['type'], config: Record<string, string>): Notification {
  const notifications = getNotifications();
  const notification: Notification = {
    id: generateId(),
    type,
    config,
    enabled: true,
  };
  notifications.push(notification);
  saveNotifications(notifications);
  return notification;
}

export function removeNotification(id: string): void {
  const notifications = getNotifications().filter(n => n.id !== id);
  saveNotifications(notifications);
}
