import React, { useState } from 'react';
import { Watch, CheckCircle2, RefreshCw, LogOut, ExternalLink, ShieldCheck, AlertCircle } from 'lucide-react';
import { smartwatchService } from '../../services/smartwatchService';
import toast from 'react-hot-toast';

const ConnectionCard = ({ connection, onSyncComplete, onDisconnectComplete }) => {
  const [connecting, setConnecting] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const data = await smartwatchService.getAuthUrl();
      if (data.authUrl) {
        window.location.href = data.authUrl; // Redirect to Google OAuth consent screen
      } else {
        toast.error('Could not generate Google authorization link.');
      }
    } catch (err) {
      toast.error('Failed to initiate Google connection');
    } finally {
      setConnecting(false);
    }
  };

  const handleSyncNow = async () => {
    setSyncing(true);
    try {
      const data = await smartwatchService.syncNow(30);
      toast.success(data.message || 'Google Fit data synced!');
      if (onSyncComplete) onSyncComplete();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to sync Google Fit data. Please try again.');
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Are you sure you want to disconnect Google Fit?')) return;
    try {
      await smartwatchService.disconnect();
      toast.success('Google Fit disconnected successfully');
      if (onDisconnectComplete) onDisconnectComplete();
    } catch (err) {
      toast.error('Failed to disconnect Google Fit');
    }
  };

  const formatLastSync = (dateStr) => {
    if (!dateStr) return 'Never';
    return new Date(dateStr).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  if (!connection?.isConnected) {
    return (
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center flex-shrink-0 shadow-inner">
              <Watch className="w-8 h-8 text-white animate-pulse" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-blue-200 text-xs font-extrabold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" /> Wearable Integration
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Connect Google Fit
              </h2>
              <p className="text-xs sm:text-sm text-blue-100/90 font-medium max-w-xl leading-relaxed">
                Connect your Google account to securely sync your fitness, heart-rate, activity, and sleep data with DiaCare AI.
              </p>
            </div>
          </div>

          <button
            onClick={handleConnect}
            disabled={connecting}
            className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-blue-700 rounded-2xl font-extrabold text-xs transition-all shadow-lg flex items-center justify-center gap-2 flex-shrink-0 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Watch className="w-4 h-4 text-blue-600" />
            {connecting ? 'Redirecting to Google...' : 'Connect Google Fit'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 shadow-xs">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <h3 className="font-extrabold text-slate-900 text-base">Google Fit Connected</h3>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Connected Account: <span className="font-bold text-slate-700">{connection.googleEmail || 'Google User'}</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Last Sync: <span className="font-semibold text-slate-600">{formatLastSync(connection.lastSyncAt)}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleSyncNow}
          disabled={syncing}
          className="flex-1 sm:flex-initial px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-2xl font-bold text-xs transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing...' : 'Sync Now'}
        </button>

        <button
          onClick={handleDisconnect}
          className="px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/70 rounded-2xl font-bold text-xs transition-all flex items-center justify-center gap-1.5"
        >
          <LogOut className="w-4 h-4 text-rose-600" />
          Disconnect
        </button>
      </div>
    </div>
  );
};

export default ConnectionCard;
