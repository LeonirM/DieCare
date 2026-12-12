import React, { useState } from 'react';
import { X, History, GitCompare, Check, TrendingUp, TrendingDown, Sparkles } from 'lucide-react';
import { useReportHistory, useCompareReports } from '../../hooks/useReportsData';

const ReportHistoryAndCompareModal = ({ isOpen, onClose, onSelectReport }) => {
  const { data: historyResponse, isLoading } = useReportHistory();
  const compareMutation = useCompareReports();

  const history = historyResponse?.data || [];
  const [selectedIds, setSelectedIds] = useState([]);
  const [comparisonResult, setComparisonResult] = useState(null);

  if (!isOpen) return null;

  const toggleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
      setComparisonResult(null);
    } else {
      if (selectedIds.length < 2) {
        setSelectedIds([...selectedIds, id]);
      }
    }
  };

  const handleRunComparison = async () => {
    if (selectedIds.length !== 2) return;
    const res = await compareMutation.mutateAsync({
      reportId1: selectedIds[0],
      reportId2: selectedIds[1],
    });
    setComparisonResult(res.data);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto animate-fadeIn">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={onClose} />

      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 p-6 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                <History className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">Health Report History & Comparison</h3>
                <p className="text-xs text-slate-500 font-medium">Select 2 reports to compare clinical improvements over time</p>
              </div>
            </div>

            <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Report Selection Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-slate-400">
                Generated Reports ({history.length}) — {selectedIds.length} Selected
              </span>

              {selectedIds.length === 2 && (
                <button
                  onClick={handleRunComparison}
                  disabled={compareMutation.isPending}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-xs hover:bg-blue-700 transition-all flex items-center gap-1.5"
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  {compareMutation.isPending ? 'Comparing...' : 'Compare 2 Reports'}
                </button>
              )}
            </div>

            {isLoading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading report history...</div>
            ) : history.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">No generated health reports in history.</div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {history.map((rep) => {
                  const isSelected = selectedIds.includes(rep._id);

                  return (
                    <div
                      key={rep._id}
                      onClick={() => toggleSelect(rep._id)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-blue-50 border-blue-400 ring-2 ring-blue-500/20'
                          : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center text-xs font-black ${
                          isSelected ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-300 text-transparent'
                        }`}>
                          ✓
                        </div>

                        <div>
                          <strong className="text-xs font-black text-slate-900 block">{rep.generatedDate} ({rep.reportVersion})</strong>
                          <span className="text-[11px] text-slate-500 font-medium">{rep.bloodSugarStatus}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs">
                        <span className="font-extrabold text-blue-700 bg-white px-2.5 py-1 rounded-xl border border-blue-200">
                          Score: {rep.healthScore}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectReport(rep);
                            onClose();
                          }}
                          className="text-xs font-bold text-blue-600 hover:underline"
                        >
                          View Report
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Comparison Results Card */}
          {comparisonResult && (
            <div className="p-5 rounded-3xl bg-blue-50/70 border border-blue-200 space-y-3 animate-fadeIn">
              <h4 className="text-xs font-black uppercase text-blue-900 tracking-wider flex items-center gap-1.5">
                <GitCompare className="w-4 h-4 text-blue-600" /> Comparison Progress Highlights
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
                <div className="p-3 rounded-2xl bg-white border border-blue-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Health Score</span>
                  <strong className={`text-base font-black ${comparisonResult.comparison.scoreImprovement >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {comparisonResult.comparison.scoreImprovement >= 0 ? '+' : ''}{comparisonResult.comparison.scoreImprovement} Pts
                  </strong>
                </div>

                <div className="p-3 rounded-2xl bg-white border border-blue-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Avg Sugar Change</span>
                  <strong className={`text-base font-black ${comparisonResult.comparison.sugarChangeMgDl <= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {comparisonResult.comparison.sugarChangeMgDl} mg/dL
                  </strong>
                </div>

                <div className="p-3 rounded-2xl bg-white border border-blue-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">HbA1c Delta</span>
                  <strong className="text-base font-black text-blue-900">
                    {comparisonResult.comparison.hbA1cChange}%
                  </strong>
                </div>

                <div className="p-3 rounded-2xl bg-white border border-blue-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Adherence Shift</span>
                  <strong className="text-base font-black text-teal-700">
                    +{comparisonResult.comparison.adherenceChangePct}%
                  </strong>
                </div>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 flex justify-end">
            <button onClick={onClose} className="px-4 py-2 rounded-2xl bg-slate-100 text-slate-700 text-xs font-bold">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportHistoryAndCompareModal;
