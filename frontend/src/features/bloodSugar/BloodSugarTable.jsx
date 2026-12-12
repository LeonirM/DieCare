import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  SlidersHorizontal,
  Download
} from 'lucide-react';
import { classifyGlucoseReading } from '../../utils/bloodSugarClassifier';

const BloodSugarTable = ({
  logs = [],
  pagination = {},
  isLoading,
  filters,
  setFilters,
  onEdit,
  onDelete,
  onExportCSV,
}) => {
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
      {/* Header & Control Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Blood Sugar History Logs</h3>
          <p className="text-xs text-slate-500">Filter, search, edit and analyze recorded glucose entries</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search notes, device..."
              value={filters.search || ''}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-blue-500"
            />
          </div>

          {/* Toggle Filter Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
              showFilters ? 'bg-blue-50 border-blue-200 text-blue-700' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          {/* Export CSV Button */}
          <button
            onClick={onExportCSV}
            className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Expanded Filter Panel */}
      {showFilters && (
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 animate-fadeIn">
          {/* Reading Type Filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Reading Type</label>
            <select
              value={filters.readingType || ''}
              onChange={(e) => setFilters({ ...filters, readingType: e.target.value, page: 1 })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-none"
            >
              <option value="">All Types</option>
              <option value="Fasting">Fasting</option>
              <option value="Before Breakfast">Before Breakfast</option>
              <option value="After Breakfast">After Breakfast</option>
              <option value="Before Lunch">Before Lunch</option>
              <option value="After Lunch">After Lunch</option>
              <option value="Before Dinner">Before Dinner</option>
              <option value="After Dinner">After Dinner</option>
              <option value="Bedtime">Bedtime</option>
              <option value="Random">Random</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Reading Status</label>
            <select
              value={filters.status || ''}
              onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-none"
            >
              <option value="">All Statuses</option>
              <option value="Critical Low">Critical Low (&lt;54)</option>
              <option value="Low">Low (54-69)</option>
              <option value="Normal">Normal (70-140)</option>
              <option value="Slightly High">Slightly High (141-180)</option>
              <option value="High">High (181-250)</option>
              <option value="Critical High">Critical High (&gt;250)</option>
            </select>
          </div>

          {/* Min Value */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Min mg/dL</label>
            <input
              type="number"
              placeholder="e.g. 70"
              value={filters.minValue || ''}
              onChange={(e) => setFilters({ ...filters, minValue: e.target.value, page: 1 })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-none"
            />
          </div>

          {/* Max Value */}
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Max mg/dL</label>
            <input
              type="number"
              placeholder="e.g. 180"
              value={filters.maxValue || ''}
              onChange={(e) => setFilters({ ...filters, maxValue: e.target.value, page: 1 })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-none"
            />
          </div>

          {/* Reset Filters */}
          <div className="flex items-end">
            <button
              onClick={() => setFilters({ page: 1, limit: 10 })}
              className="w-full py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}

      {/* Table Data */}
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 bg-slate-50/50">
              <th className="py-3 px-4 rounded-l-xl">Date & Time</th>
              <th className="py-3 px-4">Reading</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Meal Tag</th>
              <th className="py-3 px-4">Device</th>
              <th className="py-3 px-4">Notes</th>
              <th className="py-3 px-4 text-right rounded-r-xl">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {isLoading ? (
              <tr>
                <td colSpan="7" className="py-12 text-center text-slate-400">
                  Loading blood sugar history...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-12 text-center text-slate-500 font-medium">
                  No blood sugar readings match your filters.
                </td>
              </tr>
            ) : (
              logs.map((log) => {
                const classification = classifyGlucoseReading(log.readingValue);
                return (
                  <tr key={log._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      <div>{log.date}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{log.time}</div>
                    </td>

                    <td className="py-3.5 px-4 font-extrabold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{log.readingValue} <span className="text-[10px] font-normal text-slate-400">mg/dL</span></span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${classification.badgeColor}`}>
                          {log.readingStatus}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-700 font-medium">{log.readingType}</td>
                    <td className="py-3.5 px-4 text-slate-500">{log.mealTag || '--'}</td>
                    <td className="py-3.5 px-4 text-slate-500">{log.device || 'Manual'}</td>
                    <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate">{log.notes || '--'}</td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onEdit(log)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                          title="Edit reading"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(log._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                          title="Delete reading"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500 font-medium">
          <span>
            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total logs)
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => setFilters({ ...filters, page: pagination.page - 1 })}
              className="p-2 rounded-xl border border-slate-200 disabled:opacity-50 hover:bg-slate-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setFilters({ ...filters, page: pagination.page + 1 })}
              className="p-2 rounded-xl border border-slate-200 disabled:opacity-50 hover:bg-slate-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BloodSugarTable;
