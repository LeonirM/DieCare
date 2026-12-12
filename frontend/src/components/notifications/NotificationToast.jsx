import React, { useEffect } from 'react';
import { onForegroundMessage } from '../../services/firebase';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Pill, Syringe, Activity, Utensils, Dumbbell, Bell } from 'lucide-react';
import { notificationService } from '../../services/notificationService';

const NotificationToastListener = () => {
  const navigate = useNavigate();

  useEffect(() => {
    let unsubscribe = () => {};

    const setupListener = async () => {
      unsubscribe = await onForegroundMessage((payload) => {
        const title = payload.notification?.title || payload.data?.title || 'Reminder Alert';
        const message = payload.notification?.body || payload.data?.message || 'You have a new reminder';
        const actionUrl = payload.data?.actionUrl || '/dashboard';
        const notifId = payload.data?.notificationId;
        const type = payload.data?.type || 'REMINDER';

        const getIcon = () => {
          if (type.includes('MEDIC')) return <Pill className="w-5 h-5 text-emerald-600" />;
          if (type.includes('INSULIN')) return <Syringe className="w-5 h-5 text-blue-600" />;
          if (type.includes('BLOOD')) return <Activity className="w-5 h-5 text-rose-600" />;
          if (type.includes('DIET')) return <Utensils className="w-5 h-5 text-amber-600" />;
          if (type.includes('EXER')) return <Dumbbell className="w-5 h-5 text-indigo-600" />;
          return <Bell className="w-5 h-5 text-blue-600" />;
        };

        toast.custom(
          (t) => (
            <div
              className={`${
                t.visible ? 'animate-enter' : 'animate-leave'
              } max-w-sm w-full bg-white shadow-2xl rounded-2xl border border-slate-200 pointer-events-auto flex flex-col p-4 font-sans`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-slate-100 rounded-xl flex-shrink-0">
                  {getIcon()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 leading-tight">{title}</p>
                  <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">{message}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={async () => {
                    toast.dismiss(t.id);
                    if (notifId) {
                      await notificationService.completeNotification(notifId);
                    }
                    if (actionUrl) navigate(actionUrl);
                  }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold transition-all"
                >
                  {type.includes('MEDIC')
                    ? 'Mark Taken'
                    : type.includes('INSULIN')
                    ? 'Log Insulin'
                    : type.includes('BLOOD')
                    ? 'Log Reading'
                    : 'View Action'}
                </button>
                <button
                  onClick={() => toast.dismiss(t.id)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[11px] font-semibold transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ),
          { duration: 8000 }
        );
      });
    };

    setupListener();

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [navigate]);

  return null;
};

export default NotificationToastListener;
