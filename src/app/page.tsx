'use client';

import { useState, useEffect, useCallback } from 'react';
import { Monitor, MonitorStats } from '../types/monitor';
import {
  getMonitors,
  addMonitor,
  removeMonitor,
  saveMonitors,
} from '../lib/storage';
import {
  runMonitorCheck,
  getStatusColor,
  getStatusBg,
  formatUptime,
  formatResponseTime,
  formatLastCheck,
} from '../lib/monitor';

export default function Home() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [newMonitor, setNewMonitor] = useState({ url: '', name: '', interval: 5 });
  const [stats, setStats] = useState<MonitorStats>({
    totalMonitors: 0,
    upCount: 0,
    downCount: 0,
    avgUptime: 0,
  });

  // Load monitors on mount
  useEffect(() => {
    const loaded = getMonitors();
    setMonitors(loaded);
  }, []);

  // Update stats when monitors change
  useEffect(() => {
    const upCount = monitors.filter(m => m.status === 'up').length;
    const downCount = monitors.filter(m => m.status === 'down').length;
    const avgUptime = monitors.length > 0
      ? Math.round(monitors.reduce((acc, m) => acc + m.uptime, 0) / monitors.length)
      : 0;

    setStats({
      totalMonitors: monitors.length,
      upCount,
      downCount,
      avgUptime,
    });
  }, [monitors]);

  // Check all monitors
  const checkAll = useCallback(async () => {
    setIsChecking(true);
    const updated = await Promise.all(
      monitors.map(async (monitor) => {
        const checked = await runMonitorCheck(monitor);
        return checked;
      })
    );
    setMonitors(updated);
    setIsChecking(false);
  }, [monitors]);

  // Auto-check on mount and periodically
  useEffect(() => {
    if (monitors.length === 0) return;

    // Initial check
    checkAll();

    // Set up interval
    const interval = setInterval(checkAll, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [monitors.length]);

  const handleAddMonitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMonitor.url) return;

    // Add https if no protocol
    let url = newMonitor.url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    const monitor = addMonitor(url, newMonitor.name || url, newMonitor.interval);
    setMonitors([...monitors, monitor]);
    setShowAddModal(false);
    setNewMonitor({ url: '', name: '', interval: 5 });
  };

  const handleRemoveMonitor = (id: string) => {
    removeMonitor(id);
    setMonitors(monitors.filter(m => m.id !== id));
  };

  const handleCheckSingle = async (id: string) => {
    const monitor = monitors.find(m => m.id === id);
    if (!monitor) return;

    const checked = await runMonitorCheck(monitor);
    setMonitors(monitors.map(m => m.id === id ? checked : m));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-900">Upkeep Monitor</h1>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Monitor
          </button>
        </div>
      </header>

      {/* Stats */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">{stats.totalMonitors}</div>
            <div className="text-sm text-gray-500">Total Monitors</div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="text-2xl font-bold text-green-600">{stats.upCount}</div>
            <div className="text-sm text-gray-500">Up</div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="text-2xl font-bold text-red-600">{stats.downCount}</div>
            <div className="text-sm text-gray-500">Down</div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">{formatUptime(stats.avgUptime)}</div>
            <div className="text-sm text-gray-500">Avg Uptime</div>
          </div>
        </div>
      </div>

      {/* Monitor List */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Your Monitors</h2>
          <button
            onClick={checkAll}
            disabled={isChecking || monitors.length === 0}
            className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            {isChecking ? 'Checking...' : 'Check All'}
          </button>
        </div>

        {monitors.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No monitors yet</h3>
            <p className="text-gray-500 mb-4">Add your first website to start monitoring its uptime.</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Your First Monitor
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {monitors.map((monitor) => (
              <div
                key={monitor.id}
                className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${getStatusBg(monitor.status)}`} />
                  <div>
                    <div className="font-medium text-gray-900">{monitor.name}</div>
                    <div className="text-sm text-gray-500">{monitor.url}</div>
                  </div>
                </div>

                <div className="flex items-center gap-8">
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-900">{formatUptime(monitor.uptime)}</div>
                    <div className="text-xs text-gray-500">Uptime</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-900">
                      {monitor.lastCheck ? formatResponseTime(monitor.checks[0]?.responseTime || 0) : '-'}
                    </div>
                    <div className="text-xs text-gray-500">Response</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-900">{formatLastCheck(monitor.lastCheck)}</div>
                    <div className="text-xs text-gray-500">Last Check</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCheckSingle(monitor.id)}
                      className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                      title="Check now"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleRemoveMonitor(monitor.id)}
                      className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-gray-100"
                      title="Remove"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Add New Monitor</h2>
            <form onSubmit={handleAddMonitor}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Website URL
                  </label>
                  <input
                    type="text"
                    value={newMonitor.url}
                    onChange={(e) => setNewMonitor({ ...newMonitor, url: e.target.value })}
                    placeholder="https://example.com"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Display Name (optional)
                  </label>
                  <input
                    type="text"
                    value={newMonitor.name}
                    onChange={(e) => setNewMonitor({ ...newMonitor, name: e.target.value })}
                    placeholder="My Website"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check Interval
                  </label>
                  <select
                    value={newMonitor.interval}
                    onChange={(e) => setNewMonitor({ ...newMonitor, interval: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={1}>Every 1 minute</option>
                    <option value={5}>Every 5 minutes</option>
                    <option value={10}>Every 10 minutes</option>
                    <option value={30}>Every 30 minutes</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add Monitor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
