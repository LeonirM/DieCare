import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  HeartPulse, 
  LayoutDashboard, 
  Bot,
  Activity, 
  Utensils, 
  Pill, 
  Syringe, 
  Flame, 
  CheckCircle2, 
  Bell, 
  TrendingUp, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  User, 
  Search, 
  Clock, 
  FileText,
  ChevronDown,
  Dumbbell,
  Watch
} from 'lucide-react';

import { useNavigate, useLocation } from 'react-router-dom';
import SearchModal from '../components/modals/SearchModal';
import FloatingAiChatBot from '../components/aiChat/FloatingAiChatBot';
import NotificationBellDropdown from '../components/notifications/NotificationBellDropdown';
import NotificationPermissionPrompt from '../components/notifications/NotificationPermissionPrompt';
import NotificationToastListener from '../components/notifications/NotificationToast';


const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [lastSynced, setLastSynced] = useState('Just now');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const timer = setInterval(() => {
      setLastSynced('Just now');
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Smartwatch', icon: Watch, path: '/smartwatch' },
    { name: 'Notifications', icon: Bell, path: '/dashboard/notifications' },
    { name: 'Blood Sugar', icon: Activity, path: '/dashboard/blood-sugar' },
    { name: 'Medication', icon: Pill, path: '/dashboard/medications' },
    { name: 'Insulin', icon: Syringe, path: '/dashboard/insulin' },
    { name: 'Diet & Meals', icon: Utensils, path: '/dashboard/diet' },
    { name: 'AI Exercise', icon: Dumbbell, path: '/dashboard/exercise' },
    { name: 'Reminders', icon: Clock, path: '/dashboard/reminders' },
    { name: 'Medical Reports', icon: FileText, path: '/dashboard/reports' },
    { name: 'Health Timeline', icon: TrendingUp, path: '/dashboard/timeline' },
  ];


  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-8 shadow-xs">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <HeartPulse className="w-5 h-5 animate-pulse" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900">
              DiaCare <span className="text-blue-600">AI</span>
            </span>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="flex items-center gap-3 sm:gap-6">
          <button
            onClick={() => setSearchModalOpen(true)}
            className="flex items-center gap-3 bg-slate-100/80 hover:bg-slate-100 border border-slate-200/80 rounded-full px-4 py-2 w-48 sm:w-72 text-slate-500 text-xs transition-all shadow-xs"
          >
            <Search className="w-4 h-4 text-slate-400" />
            <span className="truncate">Search sugar, medicine, meals...</span>
            <kbd className="hidden sm:inline-block ml-auto text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded font-mono text-slate-400">
              ⌘K
            </kbd>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Last Sync Indicator */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <Clock className="w-3 h-3" />
              <span>Synced {lastSynced}</span>
            </div>

            {/* In-App Notification Bell & Dropdown */}
            <NotificationBellDropdown />


            <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block"></div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2.5 p-1 rounded-full hover:bg-slate-100 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                  {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'P'}
                </div>
                <span className="hidden sm:inline-block text-xs font-semibold text-slate-800">
                  {user?.fullName?.split(' ')[0] || 'Patient'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-fadeIn">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900 leading-tight">{user?.fullName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => { setProfileDropdownOpen(false); navigate('/dashboard/profile'); }}
                    className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-semibold"
                  >
                    <User className="w-4 h-4 text-indigo-500" /> My Health Profile
                  </button>
                  <button
                    onClick={() => { setProfileDropdownOpen(false); handleLogout(); }}
                    className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-semibold"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex flex-1 relative">
        {/* Sidebar */}
        <aside
          className={`
            fixed lg:sticky top-16 left-0 z-20 h-[calc(100vh-4rem)] w-64 bg-white border-r border-slate-200 p-4 flex flex-col justify-between transition-transform duration-300 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}
        >
          <div className="space-y-1">
            <div className="px-3 py-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Navigation Menu
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.name}
                  onClick={() => {
                    if (item.path) {
                      navigate(item.path);
                    }
                    setSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all text-left group
                    ${isActive 
                      ? 'bg-blue-50 text-blue-700 font-bold shadow-xs border border-blue-100' 
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}
                  `}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-blue-600'}`} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>

          {/* Sidebar Bottom Profile Card */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div
              onClick={() => navigate('/dashboard/profile')}
              className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between cursor-pointer hover:bg-slate-100/80 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs shadow-xs">
                  {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'P'}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 leading-tight">{user?.fullName || 'Patient'}</p>
                  <p className="text-[10px] text-slate-400 capitalize">{user?.role || 'Patient'}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Logout"
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div 
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-10 lg:hidden"
          />
        )}

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-8">
          {children}
        </main>
      </div>

      {/* Global Search Modal */}
      <SearchModal isOpen={searchModalOpen} onClose={() => setSearchModalOpen(false)} />

      {/* Global Floating AI Health Assistant Chatbot */}
      <FloatingAiChatBot />

      {/* Notification Toast Listener for real-time foreground in-app alerts */}
      <NotificationToastListener />

      {/* Notification Permission Prompt */}
      <NotificationPermissionPrompt />
    </div>
  );
};


export default DashboardLayout;
