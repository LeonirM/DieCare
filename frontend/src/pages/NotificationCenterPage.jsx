import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { 
  Bell, 
  Pill, 
  Syringe, 
  Activity, 
  Utensils, 
  Dumbbell, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  Check, 
  CheckCheck, 
  Trash2, 
  ExternalLink, 
  Filter, 
  Settings, 
  Calendar,
  Zap,
  MoreVertical
} from 'lucide-react';
import { notificationService } from '../services/notificationService';
import NotificationPreferencesModal from '../components/notifications/NotificationPreferencesModal';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';


const NotificationCenterPage = () => {
  const [activeTab, setActiveTab] = useState('ALL');
  const [timeframe, setTimeframe] = useState('all'); // all, today, yesterday, last7days, last30days
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [snoozeModal, setSnoozeModal] = useState({ open: false, id: null });
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeTab !== 'ALL' && activeTab !== 'UNREAD') {
        params.type = activeTab;
      }
      if (activeTab === 'UNREAD') {
        params.isRead = 'false';
      }
      if (timeframe !== 'all') {
        params.timeframe = timeframe;
      }

      const data = await notificationService.getNotifications(params);
      setNotifications(data.notifications || []);
      setTotalCount(data.total || 0);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error('Failed to load notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [activeTab, timeframe]);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true, status: 'Read' } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      toast.success('Marked as read');
    } catch (err) {
      toast.error('Could not mark as read');
    }
  };

  const handleMarkUnread = async (id) => {
    try {
      await notificationService.markAsUnread(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: false } : n))
      );
      setUnreadCount((prev) => prev + 1);
      toast.success('Marked as unread');
    } catch (err) {
      toast.error('Could not mark as unread');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, status: 'Read' })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (err) {
      toast.error('Failed to mark all as read');
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      toast.success('Notification deleted');
    } catch (err) {
      toast.error('Failed to delete notification');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to clear all notifications?')) return;
    try {
      await notificationService.clearNotifications();
      setNotifications([]);
      setUnreadCount(0);
      toast.success('All notifications cleared');
    } catch (err) {
      toast.error('Failed to clear notifications');
    }
  };

  const handleSnooze = async (minutes) => {
    if (!snoozeModal.id) return;
    try {
      await notificationService.snoozeNotification(snoozeModal.id, minutes);
      toast.success(`Snoozed for ${minutes} minutes`);
      setSnoozeModal({ open: false, id: null });
      fetchNotifications();
    } catch (err) {
      toast.error('Failed to snooze reminder');
    }
  };

  const handleComplete = async (id) => {
    try {
      await notificationService.completeNotification(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, status: 'Completed', isRead: true } : n))
      );
      toast.success('Marked as completed!');
    } catch (err) {
      toast.error('Failed to complete task');
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'MEDICATION':
        return <Pill className="w-5 h-5 text-emerald-600" />;
      case 'INSULIN':
        return <Syringe className="w-5 h-5 text-blue-600" />;
      case 'BLOOD_SUGAR':
        return <Activity className="w-5 h-5 text-rose-600" />;
      case 'DIET':
        return <Utensils className="w-5 h-5 text-amber-600" />;
      case 'EXERCISE':
        return <Dumbbell className="w-5 h-5 text-indigo-600" />;
      default:
        return <Bell className="w-5 h-5 text-blue-600" />;
    }
  };

  const tabs = [
    { key: 'ALL', label: 'All' },
    { key: 'UNREAD', label: `Unread (${unreadCount})` },
    { key: 'MEDICATION', label: 'Medication' },
    { key: 'INSULIN', label: 'Insulin' },
    { key: 'BLOOD_SUGAR', label: 'Blood Sugar' },
    { key: 'DIET', label: 'Diet' },
    { key: 'EXERCISE', label: 'Exercise' },
    { key: 'SYSTEM', label: 'System' },
  ];

  // Group notifications by date label
  const groupNotificationsByDate = (list) => {
    const groups = {};
    const todayStr = new Date().toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    list.forEach((item) => {
      const itemDate = new Date(item.createdAt);
      let dateKey = itemDate.toDateString();
      if (dateKey === todayStr) dateKey = 'Today';
      else if (dateKey === yesterdayStr) dateKey = 'Yesterday';
      else {
        dateKey = itemDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }

      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(item);
    });

    return groups;
  };

  const groupedNotifications = groupNotificationsByDate(notifications);

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-12">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-wider mb-1">
              <Bell className="w-4 h-4" /> Centralized Notifications & Reminders
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Notification Center
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1">
              Stay synchronized with medication, insulin, diet, blood sugar, and exercise schedules.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setPrefsOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition-all shadow-xs"
            >
              <Settings className="w-4 h-4 text-slate-500" />
              Settings & Preferences
            </button>

            {notifications.length > 0 && (
              <button
                onClick={handleClearAll}
                className="flex items-center gap-1.5 px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-2xl text-xs font-bold transition-all"
              >
                <Trash2 className="w-4 h-4" /> Clear All
              </button>
            )}
          </div>
        </div>

        {/* Notifications List Area */}
        <div className="space-y-6">

            {/* Filter Tabs */}
            <div className="bg-white rounded-3xl p-3 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all ${
                      activeTab === tab.key
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                        : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Timeframe Filter & Batch Read */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 px-1">
                <div className="flex items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    className="text-xs font-bold text-slate-700 bg-transparent border-none focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Dates</option>
                    <option value="today">Today</option>
                    <option value="yesterday">Yesterday</option>
                    <option value="last7days">Last 7 Days</option>
                    <option value="last30days">Last 30 Days</option>
                  </select>
                </div>

                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
                  >
                    <CheckCheck className="w-4 h-4" /> Mark All as Read
                  </button>
                )}
              </div>
            </div>

            {/* Notification List by Date Group */}
            {loading ? (
              <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-4 animate-pulse">
                <div className="h-6 w-32 bg-slate-200 rounded mx-auto"></div>
                <div className="h-16 bg-slate-100 rounded-2xl"></div>
                <div className="h-16 bg-slate-100 rounded-2xl"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-slate-900">No notifications found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  You don't have any notifications under this filter category.
                </p>
              </div>
            ) : (
              Object.keys(groupedNotifications).map((dateGroup) => (
                <div key={dateGroup} className="space-y-3">
                  <div className="flex items-center gap-2 px-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                      {dateGroup}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {groupedNotifications[dateGroup].map((item) => (
                      <div
                        key={item._id}
                        className={`bg-white rounded-3xl p-5 border transition-all shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                          !item.isRead
                            ? 'border-blue-200 ring-1 ring-blue-100 bg-gradient-to-r from-blue-50/30 to-white'
                            : 'border-slate-200/80 hover:border-slate-300'
                        }`}
                      >
                        {/* Left Side: Icon & Details */}
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
                            {getTypeIcon(item.type)}
                          </div>

                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-extrabold text-sm text-slate-900">{item.title}</span>
                              {!item.isRead && (
                                <span className="w-2 h-2 rounded-full bg-blue-600 ring-4 ring-blue-100"></span>
                              )}
                              <span
                                className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                                  item.status === 'Completed'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : item.status === 'Missed'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {item.status}
                              </span>
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed font-medium">{item.message}</p>

                            <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-400 font-semibold">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              <span>•</span>
                              <span className="capitalize">{item.module || item.type}</span>
                            </div>
                          </div>
                        </div>

                        {/* Right Side: Quick Action Buttons */}
                        <div className="flex items-center gap-2 w-full md:w-auto justify-end pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                          {item.status !== 'Completed' && (
                            <button
                              onClick={() => handleComplete(item._id)}
                              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                            >
                              Complete
                            </button>
                          )}

                          <button
                            onClick={() => setSnoozeModal({ open: true, id: item._id })}
                            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
                          >
                            Snooze
                          </button>

                          {item.actionUrl && (
                            <button
                              onClick={() => navigate(item.actionUrl)}
                              className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
                            >
                              Open Module <ExternalLink className="w-3 h-3" />
                            </button>
                          )}

                          {item.isRead ? (
                            <button
                              onClick={() => handleMarkUnread(item._id)}
                              title="Mark as unread"
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-xl transition-colors"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleMarkRead(item._id)}
                              title="Mark as read"
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                            >
                              <CheckCheck className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(item._id)}
                            title="Delete notification"
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      {/* Preferences Modal */}

      <NotificationPreferencesModal isOpen={prefsOpen} onClose={() => setPrefsOpen(false)} />

      {/* Snooze Dialog */}
      {snoozeModal.open && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-5 animate-fadeIn">
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">Snooze Reminder</h3>
              <p className="text-xs text-slate-500 mt-1">Select snooze duration for this reminder</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[10, 15, 30, 60].map((mins) => (
                <button
                  key={mins}
                  onClick={() => handleSnooze(mins)}
                  className="p-3 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 transition-all text-center"
                >
                  {mins === 60 ? '1 Hour' : `${mins} Minutes`}
                </button>
              ))}
            </div>

            <button
              onClick={() => setSnoozeModal({ open: false, id: null })}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default NotificationCenterPage;
