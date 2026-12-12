import React, { useState } from 'react';
import Chart from 'react-apexcharts';
import { useBloodSugarSummary } from '../../hooks/useDashboardData';
import { Activity, Calendar } from 'lucide-react';

const GlucoseTrendChart = () => {
  const [days, setDays] = useState(7);
  const { data, isLoading } = useBloodSugarSummary(days);

  const summary = data?.data;
  const logs = summary?.logs || [];

  // Prepare chart series and categories
  const categories = logs.length > 0
    ? logs.map((l) => new Date(l.recordedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const seriesData = logs.length > 0
    ? logs.map((l) => l.value)
    : [110, 125, 98, 142, 115, 108, 112];

  const chartOptions = {
    chart: {
      type: 'area',
      height: 280,
      toolbar: { show: false },
      fontFamily: 'Inter, sans-serif',
      sparkline: { enabled: false },
    },
    colors: ['#2563EB'],
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.4,
        opacityTo: 0.05,
        stops: [0, 90, 100],
      },
    },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 3 },
    xaxis: {
      categories,
      labels: { style: { colors: '#94A3B8', fontSize: '11px', fontWeight: 500 } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      min: 60,
      max: 200,
      labels: {
        style: { colors: '#94A3B8', fontSize: '11px' },
        formatter: (val) => `${val} mg/dL`,
      },
    },
    annotations: {
      yaxis: [
        {
          y: 70,
          y2: 140,
          fillColor: '#10B981',
          opacity: 0.1,
          label: {
            text: 'Target Range (70-140 mg/dL)',
            style: { color: '#059669', background: '#ECFDF5', fontSize: '10px', fontWeight: 600 },
          },
        },
      ],
    },
    tooltip: {
      theme: 'light',
      y: { formatter: (val) => `${val} mg/dL` },
    },
    grid: {
      borderColor: '#F1F5F9',
      strokeDashArray: 4,
    },
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Blood Sugar Trend</h3>
            <p className="text-xs text-slate-500">Glycemic control trajectory & target band</p>
          </div>
        </div>

        {/* 7d / 30d / 90d Filter */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                days === d
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 flex items-center justify-center text-xs text-slate-400">
          Loading chart data...
        </div>
      ) : (
        <Chart options={chartOptions} series={[{ name: 'Glucose', data: seriesData }]} type="area" height={280} />
      )}
    </div>
  );
};

export default GlucoseTrendChart;
