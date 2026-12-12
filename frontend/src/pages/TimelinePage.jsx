import React from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useGroupedTimeline } from '../hooks/useReportData';
import GroupedHealthTimeline from '../components/timeline/GroupedHealthTimeline';
import { Clock } from 'lucide-react';

const TimelinePage = () => {
  const { data: timelineData, isLoading } = useGroupedTimeline();

  const groupedTimeline = timelineData?.data?.groupedTimeline || {};

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fadeIn">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Clock className="w-7 h-7 text-indigo-600" />
            Grouped Health Timeline
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            Complete date-by-date archive of blood sugar logs, medications, meals, exercise, and check-ins.
          </p>
        </div>

        {/* Grouped Health Timeline Component */}
        <GroupedHealthTimeline groupedTimeline={groupedTimeline} isLoading={isLoading} />
      </div>
    </DashboardLayout>
  );
};

export default TimelinePage;
