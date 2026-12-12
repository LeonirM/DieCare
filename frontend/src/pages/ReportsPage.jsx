import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import HealthLockerView from '../components/reports/HealthLockerView';
import DiaCareHealthReportView from '../components/reports/DiaCareHealthReportView';
import DocumentPreviewDrawer from '../components/reports/DocumentPreviewDrawer';
import ReportHistoryAndCompareModal from '../components/reports/ReportHistoryAndCompareModal';
import { useGenerateHealthReport, useReportHistory } from '../hooks/useReportsData';
import {
  Folder,
  FileText,
  History,
  Sparkles,
  ShieldCheck,
  GitCompare,
  Layers,
} from 'lucide-react';

const ReportsPage = () => {
  // Tab Section: 'locker' | 'ai-report'
  const [activeSection, setActiveSection] = useState('locker');

  // Selected document for right preview drawer
  const [selectedDoc, setSelectedDoc] = useState(null);

  // History & Compare Modal State
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Active Report State
  const [activeReport, setActiveReport] = useState(null);

  const generateReportMutation = useGenerateHealthReport();
  const { data: historyResponse } = useReportHistory();
  const historyList = historyResponse?.data || [];

  const handleGenerateHealthReport = async () => {
    const res = await generateReportMutation.mutateAsync();
    setActiveReport(res.data);
    setActiveSection('ai-report');
  };

  // Default active report fallback
  const currentReport = activeReport || historyList[0] || null;

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fadeIn">
        {/* Top Header Control Bar */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-slate-200/80 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-0.5 rounded-full text-[11px] font-black bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" /> Digital Health Locker & AI Summaries
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Medical Records & Health Locker
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl font-medium">
                Store prescriptions, blood test results, doctor notes, and imaging scans in organized folders. Generate website-based health reports for patient tracking.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
              <button
                onClick={() => setIsHistoryOpen(true)}
                className="px-3.5 py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 transition-colors flex items-center gap-1.5 border border-slate-200"
              >
                <History className="w-4 h-4 text-blue-600" /> History & Compare ({historyList.length})
              </button>

              <button
                onClick={handleGenerateHealthReport}
                disabled={generateReportMutation.isPending}
                className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white font-bold text-xs shadow-xs hover:bg-blue-700 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                {generateReportMutation.isPending ? 'Generating...' : 'Generate AI Health Report'}
              </button>
            </div>
          </div>

          {/* Section Navigation Tabs */}
          <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
            <button
              onClick={() => setActiveSection('locker')}
              className={`px-4 py-2 rounded-2xl font-black text-xs transition-all flex items-center gap-2 border ${
                activeSection === 'locker'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Folder className="w-4 h-4" /> 1. Digital Health Locker (Drive)
            </button>

            <button
              onClick={() => setActiveSection('ai-report')}
              className={`px-4 py-2 rounded-2xl font-black text-xs transition-all flex items-center gap-2 border ${
                activeSection === 'ai-report'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <FileText className="w-4 h-4" /> 2. DiaCare Health Report
            </button>
          </div>
        </div>

        {/* Active Section Content */}
        {activeSection === 'locker' ? (
          <HealthLockerView onSelectDocument={(doc) => setSelectedDoc(doc)} />
        ) : (
          <DiaCareHealthReportView
            reportData={currentReport}
            onGenerateNew={handleGenerateHealthReport}
          />
        )}

        {/* Document Preview Drawer */}
        <DocumentPreviewDrawer
          isOpen={!!selectedDoc}
          onClose={() => setSelectedDoc(null)}
          doc={selectedDoc}
        />

        {/* Report History & Compare Modal */}
        <ReportHistoryAndCompareModal
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          onSelectReport={(rep) => {
            setActiveReport(rep);
            setActiveSection('ai-report');
          }}
        />
      </div>
    </DashboardLayout>
  );
};

export default ReportsPage;
