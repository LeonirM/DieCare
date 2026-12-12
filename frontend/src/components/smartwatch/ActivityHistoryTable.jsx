import React, { useState, useEffect } from 'react';
import { Calendar, Filter, Footprints, MapPin, Flame, Zap, Heart, Moon } from 'lucide-react';
import { smartwatchService } from '../../services/smartwatchService';
import toast from 'react-hot-toast';

const ActivityHistoryTable = () => {
  const [timeframe, setTimeframe] = useState('last7days');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await smartwatchService.getHistory(timeframe);
      setHistory(data.history || []);
    } catch (err) {
      console.error('Failed to load activity history:', err);
      toast.error('Failed to load activity history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [timeframe]);

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Activity History</h3>
            <p className="text-xs text-slate-500 font-medium">Historical daily fitness records</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl self-start sm:self-auto">
          {[
            { key: 'today', label: 'Today' },
            { key: 'yesterday', label: 'Yesterday' },
            { key: 'last7days', label: 'Last 7 Days' },
            { key: 'last30days', label: 'Last 30 Days' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTimeframe(t.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                timeframe === t.key
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[650px]">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              <th className="pb-3 px-3">Date</th>
              <th className="pb-3 px-3">Steps</th>
              <th className="pb-3 px-3">Distance</th>
              <th className="pb-3 px-3">Calories</th>
              <th className="pb-3 px-3">Active Mins</th>
              <th className="pb-3 px-3">Avg Heart Rate</th>
              <th className="pb-3 px-3">Sleep</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
            {loading ? (
              <tr>
                <td colSpan="7" className="py-8 text-center text-slate-400 animate-pulse">
                  Loading activity history...
                </td>
              </tr>
            ) : history.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-8 text-center text-slate-400">
                  No historical fitness data available for this range.
                </td>
              </tr>
            ) : (
              history.map((row) => (
                <tr key={row.date} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-3 font-bold text-slate-900">{row.date}</td>
                  <td className="py-3.5 px-3">
                    <span className="font-extrabold text-blue-600">{row.steps > 0 ? row.steps.toLocaleString() : 'Data not available'}</span>
                  </td>
                  <td className="py-3.5 px-3">{row.distance > 0 ? `${row.distance} km` : 'Data not available'}</td>
                  <td className="py-3.5 px-3">{row.calories > 0 ? `${row.calories} kcal` : 'Data not available'}</td>
                  <td className="py-3.5 px-3">{row.activeMinutes > 0 ? `${row.activeMinutes} mins` : 'Data not available'}</td>
                  <td className="py-3.5 px-3">
                    {row.avgHeartRate ? (
                      <span className="inline-block px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 font-bold">
                        {row.avgHeartRate} bpm
                      </span>
                    ) : (
                      <span className="text-slate-400 font-normal italic">Data not available</span>
                    )}
                  </td>
                  <td className="py-3.5 px-3">
                    {row.sleep > 0 ? (
                      <span className="inline-block px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-bold">
                        {row.sleep} hrs
                      </span>
                    ) : (
                      <span className="text-slate-400 font-normal italic">Data not available</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActivityHistoryTable;
