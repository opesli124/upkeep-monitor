import { Check, Monitor } from '../types/monitor';
import { generateId, updateMonitor } from './storage';

export async function checkUrl(url: string): Promise<Check> {
  const startTime = Date.now();

  try {
    // Add a cache-busting param to avoid cached responses
    const checkUrl = `${url}${url.includes('?') ? '&' : '?'}_=${Date.now()}`;

    const response = await fetch(checkUrl, {
      method: 'HEAD',
      mode: 'no-cors', // no-cors allows us to check if the request went through
      cache: 'no-store',
    });

    const responseTime = Date.now() - startTime;

    // With no-cors, we can't read the status, but if the request completed
    // without error, we assume it's up
    return {
      id: generateId(),
      timestamp: new Date().toISOString(),
      status: 'up',
      responseTime,
      statusCode: 200,
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    return {
      id: generateId(),
      timestamp: new Date().toISOString(),
      status: 'down',
      responseTime,
      statusCode: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function runMonitorCheck(monitor: Monitor): Promise<Monitor> {
  const check = await checkUrl(monitor.url);

  // Keep only last 100 checks
  const checks = [check, ...monitor.checks].slice(0, 100);

  // Calculate uptime from last 100 checks
  const upChecks = checks.filter(c => c.status === 'up').length;
  const uptime = Math.round((upChecks / checks.length) * 100);

  // Determine overall status
  const lastThreeDown = checks.slice(0, 3).every(c => c.status === 'down');
  const status = lastThreeDown ? 'down' : check.status;

  const updatedMonitor: Partial<Monitor> = {
    status,
    lastCheck: check.timestamp,
    nextCheck: new Date(Date.now() + monitor.interval * 60 * 1000).toISOString(),
    uptime,
    checks,
  };

  updateMonitor(monitor.id, updatedMonitor);

  return { ...monitor, ...updatedMonitor };
}

export function getStatusColor(status: Monitor['status']): string {
  switch (status) {
    case 'up':
      return 'text-green-500';
    case 'down':
      return 'text-red-500';
    default:
      return 'text-yellow-500';
  }
}

export function getStatusBg(status: Monitor['status']): string {
  switch (status) {
    case 'up':
      return 'bg-green-500';
    case 'down':
      return 'bg-red-500';
    default:
      return 'bg-yellow-500';
  }
}

export function formatUptime(uptime: number): string {
  return `${uptime}%`;
}

export function formatResponseTime(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function formatLastCheck(timestamp: string | null): string {
  if (!timestamp) return 'Never';

  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return date.toLocaleDateString();
}
