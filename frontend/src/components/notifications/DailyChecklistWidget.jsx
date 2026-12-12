import React, { useState, useEffect } from 'react';
import { CheckSquare, Square, CheckCircle2, Clock, Pill, Syringe, Activity, Utensils, Dumbbell, Calendar, RefreshCw } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const DailyChecklistWidget = ({ onTaskComplete }) => {
  const [checklist, setChecklist] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchChecklist = async () => {
    setLoading(true);
    try {
      const data = await notificationService.getDailyChecklist();
      setChecklist(data.checklist);
    } catch (err) {
      console.error('Failed to load daily checklist:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChecklist();
  }, []);

  const handleToggleTask = async (task) => {
    try {
      // Optimistic update
      setChecklist((prev) => {
        if (!prev) return prev;
        const updatedTasks = prev.tasks.map((t) =>
          t.id === task.id ? { ...t, completed: !t.completed } : t
        );
        const completedTasks = updatedTasks.filter((t) => t.completed).length;
        const progressPct = updatedTasks.length > 0 ? Math.round((completedTasks / updatedTasks.length) * 100) : 0;
        return {
          ...prev,
          tasks: updatedTasks,
          completedTasks,
          progressPct,
          formattedRatio: `${completedTasks}/${updatedTasks.length}`,
        };
      });

      // Mark completed
      await notificationService.completeNotification(task.id);
      toast.success('Task marked as completed!');
      if (onTaskComplete) onTaskComplete();
    } catch (err) {
      toast.error('Failed to update task');
      fetchChecklist();
    }
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'MEDICATION':
        return <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full text-[10px] font-bold"><Pill className="w-3 h-3" /> Medication</span>;
      case 'INSULIN':
        return <span className="flex items-center gap-1 text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full text-[10px] font-bold"><Syringe className="w-3 h-3" /> Insulin</span>;
      case 'BLOOD_SUGAR':
        return <span className="flex items-center gap-1 text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full text-[10px] font-bold"><Activity className="w-3 h-3" /> Blood Sugar</span>;
      case 'DIET':
        return <span className="flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full text-[10px] font-bold"><Utensils className="w-3 h-3" /> Diet</span>;
      case 'EXERCISE':
        return <span className="flex items-center gap-1 text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full text-[10px] font-bold"><Dumbbell className="w-3 h-3" /> Exercise</span>;
      default:
        return <span className="flex items-center gap-1 text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full text-[10px] font-bold">Health Task</span>;
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs animate-pulse">
        <div className="h-6 w-48 bg-slate-200 rounded mb-4"></div>
        <div className="h-4 w-full bg-slate-100 rounded mb-6"></div>
        <div className="space-y-3">
          <div className="h-12 bg-slate-50 rounded-xl"></div>
          <div className="h-12 bg-slate-50 rounded-xl"></div>
          <div className="h-12 bg-slate-50 rounded-xl"></div>
        </div>
      </div>
    );
  }

  const tasks = checklist?.tasks || [];
  const completedRatio = checklist?.formattedRatio || '0/0';
  const progressPct = checklist?.progressPct || 0;

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg">Daily Health Checklist</h3>
            <p className="text-xs text-slate-500 font-medium">Real-time task schedule from your active care plan</p>
          </div>
        </div>
        <button
          onClick={fetchChecklist}
          title="Refresh schedule"
          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-xl transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Bar & Metric Cards */}
      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Today's Progress</span>
            <span className="text-xs font-extrabold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
              {completedRatio} Tasks Completed
            </span>
          </div>
          <span className="text-sm font-black text-slate-900">{progressPct}%</span>
        </div>
        <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden p-0.5">
          <div
            className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full rounded-full transition-all duration-500 shadow-sm"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-2.5">
        {tasks.length === 0 ? (
          <div className="text-center py-6 text-slate-400">
            <p className="text-xs font-semibold">No tasks scheduled for today</p>
            <p className="text-[11px] mt-1 text-slate-400">Add medications, insulin, or reminders to build your daily schedule.</p>
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              onClick={() => handleToggleTask(task)}
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer group ${
                task.completed
                  ? 'bg-slate-50/80 border-slate-200/60 opacity-75'
                  : 'bg-white border-slate-200/90 hover:border-blue-300 hover:shadow-xs'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <button
                  type="button"
                  className={`text-slate-400 group-hover:scale-110 transition-transform ${
                    task.completed ? 'text-emerald-500' : 'hover:text-blue-600'
                  }`}
                >
                  {task.completed ? (
                    <CheckSquare className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-300" />
                  )}
                </button>
                <div className="min-w-0">
                  <p className={`text-xs font-bold ${task.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                      <Clock className="w-3 h-3 text-slate-400" /> {task.time}
                    </span>
                    {getTypeBadge(task.type)}
                  </div>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (task.actionUrl) navigate(task.actionUrl);
                }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700 rounded-xl text-[11px] font-bold transition-colors flex-shrink-0"
              >
                Go to Module
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DailyChecklistWidget;
