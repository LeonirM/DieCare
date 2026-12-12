import React, { useState, useEffect } from 'react';
import { Bell, ShieldCheck, X } from 'lucide-react';
import { requestFcmToken } from '../../services/firebase';
import { notificationService } from '../../services/notificationService';
import toast from 'react-hot-toast';

const NotificationPermissionPrompt = () => {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if permission prompt was dismissed or already granted
    if (!('Notification' in window)) return;
    
    if (Notification.permission === 'default') {
      const dismissed = localStorage.getItem('diacare_notif_prompt_dismissed');
      if (!dismissed) {
        // Show after a brief delay for smooth UX
        const timer = setTimeout(() => setVisible(true), 1500);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const handleEnableNotifications = async () => {
    setLoading(true);
    try {
      const token = await requestFcmToken();
      if (token) {
        // Detect device / browser info
        const userAgent = navigator.userAgent;
        let browser = 'Chrome';
        if (userAgent.includes('Firefox')) browser = 'Firefox';
        else if (userAgent.includes('Edg')) browser = 'Edge';
        else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) browser = 'Safari';

        let platform = 'Windows';
        if (userAgent.includes('Mac')) platform = 'MacOS';
        else if (userAgent.includes('Android')) platform = 'Android';
        else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) platform = 'iOS';

        await notificationService.registerDeviceToken({
          fcmToken: token,
          deviceType: 'web',
          browser,
          platform,
        });

        toast.success('Push notifications enabled successfully!');
      } else if (Notification.permission === 'denied') {
        toast.error('Browser push permission was blocked in browser settings.');
      }
    } catch (error) {
      console.error('Failed to enable push notifications:', error);
      toast.error('Could not activate push notifications.');
    } finally {
      setLoading(false);
      setVisible(false);
    }
  };

  const handleNotNow = () => {
    localStorage.setItem('diacare_notif_prompt_dismissed', 'true');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full p-4 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-blue-100 animate-slideUp">
      <div className="flex items-start justify-between gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0 shadow-xs">
          <Bell className="w-5 h-5 animate-bounce" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-1.5 text-blue-700 font-extrabold text-xs uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            Stay on top of your health
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Allow notifications to receive medicine, insulin, blood sugar, diet and exercise reminders even when DiaCare is not open.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <button
              onClick={handleEnableNotifications}
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/20 disabled:opacity-50"
            >
              {loading ? 'Activating...' : 'Enable Notifications'}
            </button>
            <button
              onClick={handleNotNow}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-semibold transition-colors"
            >
              Not Now
            </button>
          </div>
        </div>
        <button
          onClick={handleNotNow}
          className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default NotificationPermissionPrompt;
