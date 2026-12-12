import React from 'react';
import Chart from 'react-apexcharts';
import { Calendar } from 'lucide-react';

const GlucoseWeeklyBarChart = ({ logs = [] }) => {
  const weeklyData = [112, 118, 125, 108, 115, 122, 110];

  const chartOptions = {
    chart: {
      type: 'bar',
      height: 280,
      toolbar: { show: false },
      fontFamily: 'Inter, sans-serif',
    },
    plotOptions: {
      bar: {
        borderRadius: 8,
        columnWidth: '40%',
        distributed: true,
      },
    },
    colors: ['#3B82F6', '#3B82F6', '#F59E0B', '#10B981', '#3B82F6', '#F59E0B', '#10B981'],
    dataLabels: { enabled: false },
    legend: { show: false },
    xaxis: {
      categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      labels: { style: { colors: '#94A3B8', fontSize: '11px', fontWeight: 600 } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: { colors: '#94A3B8', fontSize: '11px' },
        formatter: (val) => `${val} mg/dL`,
      },
    },
    grid: {
      borderColor: '#F1F5F9',
      strokeDashArray: 4,
    },
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
          <Calendar className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Weekly Average Glucose</h3>
          <p className="text-xs text-slate-500">Day-by-day glycemic average</p>
        </div>
      </div>
      <Chart options={chartOptions} series={[{ name: 'Avg Glucose', data: weeklyData }]} type="bar" height={280} />
    </div>
  );
};

export default GlucoseWeeklyBarChart;
