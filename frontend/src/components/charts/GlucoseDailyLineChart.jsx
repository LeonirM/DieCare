import React from 'react';
import Chart from 'react-apexcharts';
import { Activity } from 'lucide-react';

const GlucoseDailyLineChart = ({ logs = [] }) => {
  const categories = logs.length > 0
    ? logs.map((l) => `${l.date} (${l.time || ''})`)
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const seriesData = logs.length > 0
    ? logs.map((l) => l.readingValue)
    : [110, 135, 95, 160, 118, 105, 112];

  const chartOptions = {
    chart: {
      type: 'line',
      height: 280,
      toolbar: { show: false },
      fontFamily: 'Inter, sans-serif',
    },
    colors: ['#2563EB'],
    stroke: { curve: 'smooth', width: 3.5 },
    markers: {
      size: 5,
      colors: ['#2563EB'],
      strokeColors: '#FFFFFF',
      strokeWidth: 2,
      hover: { size: 7 },
    },
    xaxis: {
      categories,
      labels: { style: { colors: '#94A3B8', fontSize: '10px' }, rotate: -30 },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      min: 40,
      max: 250,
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
          opacity: 0.12,
          label: {
            text: 'Target Zone (70-140 mg/dL)',
            style: { color: '#047857', background: '#D1FAE5', fontSize: '10px', fontWeight: 700 },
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
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
          <Activity className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Daily Glucose Trend</h3>
          <p className="text-xs text-slate-500">Individual reading trajectory & green target band</p>
        </div>
      </div>
      <Chart options={chartOptions} series={[{ name: 'Glucose', data: seriesData }]} type="line" height={280} />
    </div>
  );
};

export default GlucoseDailyLineChart;
